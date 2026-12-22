"use client";

/**
 * Sound effects, synthesised with Web Audio, plus three short recorded voice lines (public/sfx).
 *
 * Everything runs through one shared AudioContext: sounds → bus (+ a small room reverb)
 * → compressor → master. The compressor lets every effect be loud and punchy without
 * clipping. The context is created on the first sound after the visitor has interacted
 * with the page (browsers block audio before that). The on/off choice is kept in
 * localStorage under "sfx" and covers the ocean, the fire and the voices too.
 */

export type SfxName =
  | "denDen" // snail phone: "purupurupuru… purupurupuru… gacha!"
  | "rattle" // closed chest shaking
  | "chestOpen" // creak, thud, ta-da fanfare, coins
  | "coin"
  | "unroll" // parchment unrolling
  | "cork" // bottle cork pop
  | "crackle" // fire flaring under the pointer
  | "wind"
  | "pop" // a bubble / speech bubble tap
  | "train" // Sea Train: steam chuffs and a two-note whistle
  | "stone" // the Poneglyph waking up
  | "toDark"; // whoosh + spooky organ and ghost wail (octopus to Thriller Bark)

const STORAGE_KEY = "sfx";
const VOLUME = 0.95;

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let bus: GainNode | null = null;
let verb: GainNode | null = null;
let noiseBuf: AudioBuffer | null = null;
let enabled: boolean | null = null;
const listeners = new Set<(on: boolean) => void>();

export function sfxEnabled(): boolean {
  if (enabled === null) {
    try {
      enabled = localStorage.getItem(STORAGE_KEY) !== "off";
    } catch {
      enabled = true;
    }
  }
  return enabled;
}

export function setSfxEnabled(on: boolean) {
  enabled = on;
  try {
    localStorage.setItem(STORAGE_KEY, on ? "on" : "off");
  } catch {}
  if (master && ctx) {
    const t = ctx.currentTime;
    master.gain.cancelScheduledValues(t);
    master.gain.setValueAtTime(master.gain.value, t);
    master.gain.linearRampToValueAtTime(on ? VOLUME : 0, t + 0.25);
  }
  if (!on) stopClip?.();
  if (on) void getCtx();
  syncFire();
  listeners.forEach((fn) => fn(on));
}

export function onSfxChange(fn: (on: boolean) => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

function hasInteracted() {
  const ua = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation;
  return ua ? ua.hasBeenActive : true;
}

function impulse(c: AudioContext, seconds: number, decay: number) {
  const len = Math.floor(c.sampleRate * seconds);
  const buf = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
  }
  return buf;
}

function getCtx(): AudioContext | null {
  if (typeof window === "undefined" || !hasInteracted()) return null;
  if (!ctx) {
    const Ctx =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    ctx = new Ctx();

    master = ctx.createGain();
    master.gain.value = sfxEnabled() ? VOLUME : 0;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -20;
    comp.knee.value = 10;
    comp.ratio.value = 5;
    comp.attack.value = 0.003;
    comp.release.value = 0.18;
    // Makeup gain after the compressor so effects sit up front.
    const makeup = ctx.createGain();
    makeup.gain.value = 1.6;
    comp.connect(makeup).connect(master).connect(ctx.destination);

    bus = ctx.createGain();
    bus.connect(comp);

    // A small wooden-room reverb shared by every sound.
    verb = ctx.createGain();
    verb.gain.value = 0.22;
    const conv = ctx.createConvolver();
    conv.buffer = impulse(ctx, 1.6, 3);
    verb.connect(conv).connect(comp);
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function noise(c: AudioContext) {
  if (!noiseBuf) {
    noiseBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const src = c.createBufferSource();
  src.buffer = noiseBuf;
  src.loop = true;
  return src;
}

/** Envelope: 0 → peak in `a` s, exponential fall to silence by `a + d` s. */
function env(c: AudioContext, t: number, peak: number, a: number, d: number) {
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(peak, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  return g;
}

function tone(
  c: AudioContext,
  out: AudioNode,
  t: number,
  freq: number,
  peak: number,
  d: number,
  type: OscillatorType = "sine",
  glideTo?: number,
) {
  const o = c.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, t + d);
  const g = env(c, t, peak, 0.005, d);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + d + 0.05);
  return o;
}

function burst(
  c: AudioContext,
  out: AudioNode,
  t: number,
  freq: number,
  q: number,
  peak: number,
  d: number,
  type: BiquadFilterType = "bandpass",
) {
  const n = noise(c);
  const f = c.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = env(c, t, peak, 0.002, d);
  n.connect(f).connect(g).connect(out);
  n.start(t, Math.random());
  n.stop(t + d + 0.05);
}

/** A held note with attack/release, optional vibrato and lowpass (brass, organ). */
function note(
  c: AudioContext,
  out: AudioNode,
  t: number,
  freq: number,
  len: number,
  peak: number,
  { type = "sawtooth" as OscillatorType, cutoff = 2400, attack = 0.03, release = 0.25, vibrato = 0, detune = 6 } = {},
) {
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.setValueAtTime(cutoff * 0.5, t);
  lp.frequency.linearRampToValueAtTime(cutoff, t + attack + 0.05);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(peak, t + attack);
  g.gain.setValueAtTime(peak, t + len);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len + release);
  lp.connect(g).connect(out);
  const oscs: OscillatorNode[] = [];
  for (const dt of [-detune, detune]) {
    const o = c.createOscillator();
    o.type = type;
    o.frequency.value = freq;
    o.detune.value = dt;
    o.connect(lp);
    oscs.push(o);
  }
  if (vibrato) {
    const lfo = c.createOscillator();
    lfo.frequency.value = 5.5;
    const depth = c.createGain();
    depth.gain.value = vibrato;
    lfo.connect(depth);
    oscs.forEach((o) => depth.connect(o.frequency));
    oscs.push(lfo);
  }
  for (const o of oscs) {
    o.start(t);
    o.stop(t + len + release + 0.05);
  }
}

/** Air rushing past: noise through a sweeping band. */
function whoosh(c: AudioContext, out: AudioNode, t: number, len: number, from: number, peakF: number, to: number, peak: number) {
  const n = noise(c);
  const f = c.createBiquadFilter();
  f.type = "bandpass";
  f.Q.value = 0.9;
  f.frequency.setValueAtTime(from, t);
  f.frequency.exponentialRampToValueAtTime(peakF, t + len * 0.45);
  f.frequency.exponentialRampToValueAtTime(to, t + len);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(peak, t + len * 0.45);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  n.connect(f).connect(g).connect(out);
  n.start(t, Math.random());
  n.stop(t + len + 0.05);
}

/** One "purupurupuru" ring of the snail phone. */
function ring(c: AudioContext, out: AudioNode, t0: number, len: number) {
  const trill = c.createOscillator();
  trill.type = "square";
  trill.frequency.value = 17;
  // Amplitude chopped by the trill → the rolling "pu-ru-pu-ru".
  const am = c.createGain();
  am.gain.value = 0.55;
  const amDepth = c.createGain();
  amDepth.gain.value = 0.45;
  trill.connect(amDepth).connect(am.gain);
  // A little pitch flutter in step with it.
  const fm = c.createGain();
  fm.gain.value = 70;
  trill.connect(fm);

  const tel = c.createBiquadFilter(); // telephone band
  tel.type = "bandpass";
  tel.frequency.value = 1300;
  tel.Q.value = 0.8;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.linearRampToValueAtTime(0.55, t0 + 0.03);
  g.gain.setValueAtTime(0.55, t0 + len - 0.06);
  g.gain.linearRampToValueAtTime(0.0001, t0 + len);
  am.connect(tel).connect(g).connect(out);

  const oscs = [trill];
  for (const [f, type, lvl] of [
    [1046, "square", 0.35],
    [1568, "triangle", 0.5],
    [784, "triangle", 0.4],
  ] as const) {
    const o = c.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f, t0);
    o.frequency.linearRampToValueAtTime(f * 0.96, t0 + len);
    fm.connect(o.frequency);
    const lg = c.createGain();
    lg.gain.value = lvl;
    o.connect(lg).connect(am);
    oscs.push(o);
  }
  for (const o of oscs) {
    o.start(t0);
    o.stop(t0 + len + 0.05);
  }
}

const SOUNDS: Record<SfxName, (c: AudioContext, out: AudioNode, t: number) => number | void> = {
  denDen(c, out, t) {
    ring(c, out, t, 0.85);
    ring(c, out, t + 1.15, 0.85);
    // "gacha!" — the receiver is picked up.
    const g = t + 2.25;
    burst(c, out, g, 1600, 2, 0.9, 0.06);
    tone(c, out, g, 220, 0.7, 0.12, "sine", 90);
    burst(c, out, g + 0.09, 2600, 3, 0.7, 0.05);
    return 2.4;
  },

  rattle(c, out, t) {
    for (let i = 0; i < 6; i++) {
      const ti = t + i * 0.07 + Math.random() * 0.015;
      // Wooden knock
      tone(c, out, ti, 180 + Math.random() * 60, 0.8, 0.09, "sine", 90);
      burst(c, out, ti, 500 + Math.random() * 200, 3, 0.7, 0.06);
      // Treasure jingling inside
      if (i % 2 === 0)
        for (let k = 0; k < 2; k++) tone(c, out, ti + k * 0.02, 2600 + Math.random() * 1600, 0.2, 0.16, "triangle");
    }
  },

  chestOpen(c, out, t) {
    // Creaking hinge
    const o = c.createOscillator();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(170, t);
    o.frequency.linearRampToValueAtTime(100, t + 0.4);
    const wob = c.createOscillator();
    wob.frequency.value = 28;
    const wobDepth = c.createGain();
    wobDepth.gain.value = 25;
    wob.connect(wobDepth).connect(o.frequency);
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 1000;
    bp.Q.value = 2.5;
    const g = env(c, t, 0.5, 0.04, 0.4);
    o.connect(bp).connect(g).connect(out);
    o.start(t);
    wob.start(t);
    o.stop(t + 0.5);
    wob.stop(t + 0.5);
    // Lid flies off: thump + whoosh
    tone(c, out, t + 0.38, 120, 1, 0.3, "sine", 45);
    burst(c, out, t + 0.38, 260, 1, 0.7, 0.14, "lowpass");
    whoosh(c, out, t + 0.36, 0.5, 400, 2600, 900, 0.35);
    // TA-DAA! brass fanfare
    const f = t + 0.52;
    note(c, out, f, 392, 0.1, 0.32, { cutoff: 2800 });
    note(c, out, f + 0.12, 523.25, 0.1, 0.32, { cutoff: 2800 });
    for (const fr of [523.25, 659.25, 783.99, 1046.5])
      note(c, out, f + 0.26, fr, 0.75, 0.22, { cutoff: 3200, vibrato: 4, release: 0.5 });
    // Sparkle glissando up
    [1318.5, 1568, 2093, 2637, 3136, 4186].forEach((fr, i) => tone(c, out, f + 0.26 + i * 0.05, fr, 0.22, 0.7, "triangle"));
    // Coins spilling
    for (let i = 0; i < 22; i++) {
      const ti = f + 0.3 + Math.random() * 1.1;
      tone(c, out, ti, 2800 + Math.random() * 3800, 0.16, 0.22, "triangle");
      tone(c, out, ti + 0.012, 4200 + Math.random() * 2400, 0.08, 0.15, "sine");
    }
    return 2;
  },

  coin(c, out, t) {
    tone(c, out, t, 1976, 0.35, 0.12, "square");
    tone(c, out, t + 0.07, 2960, 0.3, 0.45, "triangle");
    tone(c, out, t + 0.07, 5920, 0.08, 0.3, "sine");
  },

  unroll(c, out, t) {
    // Paper rustle: a run of crinkles that slows down, then the rod lands.
    let ti = t;
    for (let i = 0; i < 24; i++) {
      burst(c, out, ti, 1800 + Math.random() * 3200, 1.1, 0.45 + Math.random() * 0.3, 0.035 + Math.random() * 0.04);
      ti += 0.022 + i * 0.0025 + Math.random() * 0.018;
    }
    whoosh(c, out, t, ti - t + 0.1, 900, 3200, 1400, 0.28);
    tone(c, out, ti, 140, 0.9, 0.22, "sine", 60);
    burst(c, out, ti, 600, 1.2, 0.5, 0.08);
  },

  cork(c, out, t) {
    const o = c.createOscillator();
    o.frequency.setValueAtTime(900, t);
    o.frequency.exponentialRampToValueAtTime(160, t + 0.08);
    const g = env(c, t, 1, 0.002, 0.1);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + 0.14);
    burst(c, out, t, 2800, 1, 0.7, 0.03);
    // Glugging bubbles
    for (let i = 0; i < 4; i++) tone(c, out, t + 0.12 + i * 0.06, 500 + i * 140, 0.25, 0.07, "sine", 900 + i * 160);
  },

  crackle(c, out, t) {
    const n = 3 + Math.floor(Math.random() * 4);
    for (let i = 0; i < n; i++) {
      const ti = t + Math.random() * 0.2;
      burst(c, out, ti, 1500 + Math.random() * 4500, 5, 0.6 + Math.random() * 0.5, 0.006 + Math.random() * 0.018);
      if (Math.random() < 0.4) burst(c, out, ti, 300, 2, 0.5, 0.03, "lowpass");
    }
    whoosh(c, out, t, 0.35, 300, 900, 400, 0.18);
  },

  wind(c, out, t) {
    whoosh(c, out, t, 2.2, 260, 1100, 300, 0.55);
    whoosh(c, out, t + 0.25, 1.8, 600, 2400, 700, 0.22);
    // A faint whistle riding the gust
    const o = c.createOscillator();
    o.frequency.setValueAtTime(700, t + 0.3);
    o.frequency.linearRampToValueAtTime(1150, t + 1);
    o.frequency.linearRampToValueAtTime(820, t + 1.9);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t + 0.3);
    g.gain.linearRampToValueAtTime(0.05, t + 1);
    g.gain.linearRampToValueAtTime(0.0001, t + 2);
    o.connect(g).connect(out);
    o.start(t + 0.3);
    o.stop(t + 2.05);
  },

  pop(c, out, t) {
    tone(c, out, t, 380, 0.8, 0.09, "sine", 1400);
    burst(c, out, t, 3000, 1, 0.3, 0.02);
  },

  train(c, out, t) {
    // Chuffs that speed up as it comes past
    let ti = t;
    for (let i = 0; i < 9; i++) {
      burst(c, out, ti, 900, 0.8, 0.45, 0.09);
      burst(c, out, ti, 240, 1, 0.35, 0.07, "lowpass");
      ti += 0.19 - i * 0.009;
    }
    whoosh(c, out, t, 1.4, 260, 900, 240, 0.25);
    for (const fr of [587.33, 698.46]) note(c, out, t + 0.25, fr, 0.5, 0.07, { type: "triangle", cutoff: 2200, attack: 0.05, release: 0.3, vibrato: 3 });
    return 1.6;
  },

  stone(c, out, t) {
    burst(c, out, t, 140, 1, 0.9, 0.6, "lowpass");
    for (const [i, fr] of [146.83, 220, 293.66, 440].entries()) tone(c, out, t + 0.15 + i * 0.14, fr, 0.22, 1.4, "sine");
    return 2;
  },

  toDark(c, out, t) {
    // The octopus balloon lifts off: big whoosh.
    whoosh(c, out, t, 1.3, 200, 1800, 250, 0.8);
    whoosh(c, out, t + 0.5, 1.2, 300, 2600, 400, 0.4);
    // Haunted organ, A minor with a creepy flat note on top.
    const o = t + 1.0;
    for (const fr of [110, 164.81, 220, 261.63, 311.13])
      note(c, out, o, fr, 0.9, 0.13, { type: "square", cutoff: 1400, attack: 0.2, release: 0.5, vibrato: 2 });
    // Ghost wail "ooOOooo"
    for (const detune of [0, 9]) {
      const w = c.createOscillator();
      w.type = "sine";
      w.detune.value = detune * 10;
      w.frequency.setValueAtTime(330, o);
      w.frequency.linearRampToValueAtTime(660, o + 0.5);
      w.frequency.linearRampToValueAtTime(290, o + 1.4);
      const vib = c.createOscillator();
      vib.frequency.value = 6.5;
      const vd = c.createGain();
      vd.gain.value = 22;
      vib.connect(vd).connect(w.frequency);
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, o);
      g.gain.linearRampToValueAtTime(0.3, o + 0.35);
      g.gain.linearRampToValueAtTime(0.0001, o + 1.45);
      w.connect(g).connect(out);
      w.start(o);
      vib.start(o);
      w.stop(o + 1.5);
      vib.stop(o + 1.5);
    }
    return 2.6;
  },
};

const lastPlayed: Partial<Record<SfxName, number>> = {};

const noop = () => {};

/**
 * Play a sound. `minGapMs` drops repeats that come too close together.
 * Returns a function that fades the sound out at once (for sounds tied to an animation).
 */
export function playSfx(
  name: SfxName,
  { volume = 1, minGapMs = 0 }: { volume?: number; minGapMs?: number } = {},
): () => void {
  if (!sfxEnabled()) return noop;
  const now = performance.now();
  if (minGapMs && now - (lastPlayed[name] ?? -Infinity) < minGapMs) return noop;
  lastPlayed[name] = now;
  let out: GainNode | null = null;
  let stopped = false;
  withCtx((c) => {
    if (!stopped) out = fire(c, name, volume);
  });
  return () => {
    stopped = true;
    if (!out || !ctx) return;
    const t = ctx.currentTime;
    out.gain.cancelScheduledValues(t);
    out.gain.setValueAtTime(out.gain.value, t);
    out.gain.linearRampToValueAtTime(0, t + 0.2);
    const o = out;
    out = null;
    window.setTimeout(() => o.disconnect(), 300);
  };
}

function withCtx(run: (c: AudioContext) => void) {
  const c = getCtx();
  if (!c || !bus) return;
  if (c.state === "running") run(c);
  // The context may still be resuming after the first click.
  else void c.resume().then(() => c.state === "running" && run(c));
}

function fire(c: AudioContext, name: SfxName, volume: number): GainNode | null {
  if (!bus || !verb) return null;
  const out = c.createGain();
  out.gain.value = volume;
  out.connect(bus);
  out.connect(verb);
  const len = SOUNDS[name](c, out, c.currentTime + 0.01) ?? 2;
  window.setTimeout(() => out.disconnect(), (len + 2) * 1000);
  return out;
}

/* ------------------------------------------------------------------ */
/* Voice clips · short recordings in public/sfx                          */
/* ------------------------------------------------------------------ */

const CLIPS = {
  yohoho: "/sfx/brook-yohoho.mp3", // Brook, sweeping the dark away
  ikuzo: "/sfx/yosh-ikuzo.mp3", // cover: "Yo! Ready to sail?"
  moshi: "/sfx/moshi-moshi.mp3", // cover: "Moshi Moshi"
} as const;
export type ClipName = keyof typeof CLIPS;

const clipFiles: Partial<Record<ClipName, Promise<ArrayBuffer>>> = {};
const clipBuffers: Partial<Record<ClipName, AudioBuffer>> = {};
let stopClip: (() => void) | null = null;

/** Fetch clips ahead of time so they play the moment they are asked for. */
export function preloadClips(...names: ClipName[]) {
  for (const name of names) {
    clipFiles[name] ??= fetch(CLIPS[name]).then((r) => {
      if (!r.ok) throw new Error(`${CLIPS[name]}: ${r.status}`);
      return r.arrayBuffer();
    });
    clipFiles[name].catch(() => delete clipFiles[name]);
  }
}

/** Play a recorded line. A new line cuts off the last one. Returns a function that fades it out. */
export function playClip(name: ClipName, { volume = 1, delayMs = 0 }: { volume?: number; delayMs?: number } = {}): () => void {
  stopClip?.();
  if (!sfxEnabled()) return noop;
  const due = performance.now() + delayMs;
  let gain: GainNode | null = null;
  let stopped = false;
  const stop = () => {
    stopped = true;
    if (stopClip === stop) stopClip = null;
    if (!gain || !ctx) return;
    const t = ctx.currentTime;
    gain.gain.cancelScheduledValues(t);
    gain.gain.setValueAtTime(gain.gain.value, t);
    gain.gain.linearRampToValueAtTime(0, t + 0.12);
  };
  stopClip = stop;
  withCtx((c) => {
    preloadClips(name);
    const ready = clipBuffers[name]
      ? Promise.resolve(clipBuffers[name])
      : clipFiles[name]!.then((data) => c.decodeAudioData(data.slice(0)));
    ready
      .then((buffer) => {
        clipBuffers[name] = buffer;
        // Still loading when its moment passed? It plays as soon as it can, unless it has been stopped since.
        if (stopped || !bus) return;
        gain = c.createGain();
        gain.gain.value = volume;
        const src = c.createBufferSource();
        src.buffer = buffer;
        src.connect(gain).connect(bus);
        src.start(c.currentTime + Math.max(0, due - performance.now()) / 1000);
        src.onended = () => gain?.disconnect();
      })
      .catch(() => {});
  });
  return stop;
}

/* ------------------------------------------------------------------ */
/* Fire · a crackling campfire loop while a burning card is on screen    */
/* ------------------------------------------------------------------ */

let fireHolds = 0;
let fireStop: (() => void) | null = null;
let fireLevel: GainNode | null = null;
let waitingForGesture = false;
const FIRE_LEVEL = 0.16;

function startFireLoop(c: AudioContext, out: AudioNode): () => void {
  const level = c.createGain();
  level.gain.setValueAtTime(0, c.currentTime);
  level.gain.linearRampToValueAtTime(FIRE_LEVEL, c.currentTime + 1.2);
  level.connect(out);
  fireLevel = level;

  // The roar: low rumbling noise that breathes.
  const roar = noise(c);
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 420;
  const roarGain = c.createGain();
  roarGain.gain.value = 0.5;
  const breathe = c.createOscillator();
  breathe.frequency.value = 0.35;
  const breatheDepth = c.createGain();
  breatheDepth.gain.value = 0.22;
  breathe.connect(breatheDepth).connect(roarGain.gain);
  roar.connect(lp).connect(roarGain).connect(level);
  // The hiss of the flames.
  const hiss = noise(c);
  const bp = c.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 2800;
  bp.Q.value = 0.6;
  const hissGain = c.createGain();
  hissGain.gain.value = 0.07;
  hiss.connect(bp).connect(hissGain).connect(level);
  roar.start();
  hiss.start(c.currentTime, 0.7);
  breathe.start();

  // Pops and snaps, scheduled at random.
  const timer = window.setInterval(() => {
    const t = c.currentTime;
    const n = Math.random() < 0.25 ? 3 : Math.random() < 0.6 ? 1 : 0;
    for (let i = 0; i < n; i++) {
      const ti = t + Math.random() * 0.09;
      burst(c, level, ti, 1200 + Math.random() * 5000, 4 + Math.random() * 4, 0.4 + Math.random() * 0.7, 0.004 + Math.random() * 0.016);
    }
    if (Math.random() < 0.06) {
      // A bigger log snap
      burst(c, level, t, 900, 1, 1, 0.03);
      burst(c, level, t + 0.02, 3500, 3, 0.7, 0.02);
    }
  }, 90);

  return () => {
    window.clearInterval(timer);
    const t = c.currentTime;
    level.gain.cancelScheduledValues(t);
    level.gain.setValueAtTime(level.gain.value, t);
    level.gain.linearRampToValueAtTime(0, t + 0.6);
    for (const n of [roar, hiss, breathe]) n.stop(t + 0.7);
    window.setTimeout(() => level.disconnect(), 900);
    if (fireLevel === level) fireLevel = null;
  };
}

function syncFire() {
  if (typeof window === "undefined") return;
  const want = fireHolds > 0 && sfxEnabled();
  if (!want) {
    fireStop?.();
    fireStop = null;
    return;
  }
  if (fireStop) return;
  const c = getCtx();
  if (!c || !bus) {
    // No sound is allowed before the visitor interacts: start on their first tap or key.
    if (!waitingForGesture) {
      waitingForGesture = true;
      const go = () => {
        waitingForGesture = false;
        window.removeEventListener("pointerdown", go);
        window.removeEventListener("keydown", go);
        syncFire();
      };
      window.addEventListener("pointerdown", go);
      window.addEventListener("keydown", go);
    }
    return;
  }
  fireStop = startFireLoop(c, bus);
}

/** Keep the fire crackling while held (e.g. while a burning card is on screen). Returns release. */
export function holdFire(): () => void {
  fireHolds++;
  syncFire();
  let released = false;
  return () => {
    if (released) return;
    released = true;
    fireHolds = Math.max(0, fireHolds - 1);
    syncFire();
  };
}

/** Make the fire roar up for a moment (the pointer is feeding it). */
export function flareFire() {
  if (!ctx || !fireLevel) return;
  const t = ctx.currentTime;
  const g = fireLevel.gain;
  g.cancelScheduledValues(t);
  g.setValueAtTime(g.value, t);
  g.linearRampToValueAtTime(0.4, t + 0.08);
  g.linearRampToValueAtTime(FIRE_LEVEL, t + 0.9);
}

/* ------------------------------------------------------------------ */
/* Ocean ambience · filtered noise with a slow swell                    */
/* ------------------------------------------------------------------ */

/** Starts the ocean bed; returns a function that fades it out. Follows the sfx on/off switch. */
export function startOcean(): () => void {
  const c = getCtx();
  if (!c || !bus) return () => {};
  const src = noise(c);
  const filter = c.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 520;
  filter.Q.value = 0.6;
  const drift = c.createOscillator();
  drift.frequency.value = 0.06;
  const driftDepth = c.createGain();
  driftDepth.gain.value = 260;
  drift.connect(driftDepth).connect(filter.frequency);
  const swell = c.createGain();
  swell.gain.value = 0.6;
  const swellLfo = c.createOscillator();
  swellLfo.frequency.value = 0.09;
  const swellDepth = c.createGain();
  swellDepth.gain.value = 0.4;
  swellLfo.connect(swellDepth).connect(swell.gain);
  const level = c.createGain();
  level.gain.setValueAtTime(0, c.currentTime);
  level.gain.linearRampToValueAtTime(0.06, c.currentTime + 3);
  src.connect(filter).connect(swell).connect(level).connect(bus);
  src.start();
  drift.start();
  swellLfo.start();
  return () => {
    const t = c.currentTime;
    level.gain.cancelScheduledValues(t);
    level.gain.setValueAtTime(level.gain.value, t);
    level.gain.linearRampToValueAtTime(0, t + 0.8);
    for (const n of [src, drift, swellLfo]) n.stop(t + 0.9);
  };
}
