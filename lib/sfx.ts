"use client";

/**
 * Sound effects, synthesised with Web Audio (no audio files to download).
 * One shared AudioContext, created on the first sound after the visitor has interacted
 * with the page (browsers block audio before that). The on/off choice is kept in
 * localStorage under "sfx" and covers the ocean ambience too.
 */

export type SfxName =
  | "denDen" // snail-phone ring, "purupurupuru… gacha"
  | "rattle" // closed chest shaking
  | "chestOpen" // creak + sparkle + coins
  | "coin"
  | "unroll" // parchment unrolling
  | "cork" // bottle cork pop
  | "crackle" // fire
  | "wind"
  | "sun" // switching to Skypiea
  | "ghost"; // switching to Thriller Bark

const STORAGE_KEY = "sfx";
const VOLUME = 0.55;

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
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
  if (on) void getCtx();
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

function getCtx(): AudioContext | null {
  if (typeof window === "undefined" || !hasInteracted()) return null;
  if (!ctx) {
    const Ctx =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    ctx = new Ctx();
    master = ctx.createGain();
    master.gain.value = sfxEnabled() ? VOLUME : 0;
    master.connect(ctx.destination);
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

function tone(c: AudioContext, out: AudioNode, t: number, freq: number, peak: number, d: number, type: OscillatorType = "sine") {
  const o = c.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  const g = env(c, t, peak, 0.005, d);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + d + 0.05);
  return o;
}

function burst(c: AudioContext, out: AudioNode, t: number, freq: number, q: number, peak: number, d: number) {
  const n = noise(c);
  const f = c.createBiquadFilter();
  f.type = "bandpass";
  f.frequency.value = freq;
  f.Q.value = q;
  const g = env(c, t, peak, 0.002, d);
  n.connect(f).connect(g).connect(out);
  n.start(t, Math.random());
  n.stop(t + d + 0.05);
}

const SOUNDS: Record<SfxName, (c: AudioContext, out: AudioNode, t: number) => void> = {
  denDen(c, out, t) {
    // Two rolling trills, then the receiver is picked up.
    for (const start of [0, 1.05]) {
      const t0 = t + start;
      const len = 0.8;
      const o = c.createOscillator();
      o.type = "triangle";
      o.frequency.setValueAtTime(690, t0);
      const trill = c.createOscillator();
      trill.type = "square";
      trill.frequency.value = 21;
      const depth = c.createGain();
      depth.gain.value = 85;
      trill.connect(depth).connect(o.frequency);
      const am = c.createGain();
      am.gain.value = 0.5;
      const amLfo = c.createOscillator();
      amLfo.frequency.value = 21;
      const amDepth = c.createGain();
      amDepth.gain.value = 0.5;
      amLfo.connect(amDepth).connect(am.gain);
      const lp = c.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 2200;
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.32, t0 + 0.04);
      g.gain.setValueAtTime(0.32, t0 + len - 0.08);
      g.gain.linearRampToValueAtTime(0.0001, t0 + len);
      o.connect(am).connect(lp).connect(g).connect(out);
      for (const n of [o, trill, amLfo]) {
        n.start(t0);
        n.stop(t0 + len + 0.05);
      }
    }
    // "gacha!"
    burst(c, out, t + 2.05, 1800, 2, 0.5, 0.05);
    tone(c, out, t + 2.05, 160, 0.35, 0.09);
    burst(c, out, t + 2.13, 2600, 3, 0.35, 0.04);
  },

  rattle(c, out, t) {
    for (let i = 0; i < 5; i++) {
      const ti = t + i * 0.085 + Math.random() * 0.02;
      burst(c, out, ti, 380 + Math.random() * 160, 4, 0.55, 0.07);
      if (i % 2 === 0) tone(c, out, ti + 0.01, 2300 + Math.random() * 500, 0.08, 0.12, "triangle");
    }
  },

  chestOpen(c, out, t) {
    // Creaking hinge
    const o = c.createOscillator();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(150, t);
    o.frequency.linearRampToValueAtTime(95, t + 0.45);
    const wob = c.createOscillator();
    wob.frequency.value = 32;
    const wobDepth = c.createGain();
    wobDepth.gain.value = 18;
    wob.connect(wobDepth).connect(o.frequency);
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 900;
    bp.Q.value = 3;
    const g = env(c, t, 0.22, 0.05, 0.45);
    o.connect(bp).connect(g).connect(out);
    o.start(t);
    wob.start(t);
    o.stop(t + 0.6);
    wob.stop(t + 0.6);
    // Lid thump
    tone(c, out, t + 0.42, 85, 0.6, 0.22);
    burst(c, out, t + 0.42, 300, 1, 0.3, 0.1);
    // Sparkle: rising arpeggio
    [1046.5, 1318.5, 1568, 2093, 2637].forEach((f, i) => tone(c, out, t + 0.5 + i * 0.07, f, 0.16, 0.6));
    // Coins
    for (let i = 0; i < 14; i++) {
      tone(c, out, t + 0.55 + Math.random() * 0.8, 3000 + Math.random() * 3500, 0.06, 0.18, "triangle");
    }
  },

  coin(c, out, t) {
    tone(c, out, t, 2637, 0.12, 0.25, "triangle");
    tone(c, out, t + 0.06, 3520, 0.1, 0.35, "triangle");
  },

  unroll(c, out, t) {
    // Paper rustle: a run of tiny crinkles that slows down, then the rod lands.
    let ti = t;
    for (let i = 0; i < 26; i++) {
      burst(c, out, ti, 2200 + Math.random() * 2600, 1.2, 0.18 + Math.random() * 0.14, 0.03 + Math.random() * 0.04);
      ti += 0.025 + i * 0.0025 + Math.random() * 0.02;
    }
    const swish = noise(c);
    const hp = c.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 1500;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.09, t + 0.25);
    g.gain.exponentialRampToValueAtTime(0.0001, ti);
    swish.connect(hp).connect(g).connect(out);
    swish.start(t);
    swish.stop(ti + 0.05);
    tone(c, out, ti, 110, 0.35, 0.16);
    burst(c, out, ti, 700, 1.5, 0.2, 0.06);
  },

  cork(c, out, t) {
    const o = c.createOscillator();
    o.frequency.setValueAtTime(700, t);
    o.frequency.exponentialRampToValueAtTime(140, t + 0.07);
    const g = env(c, t, 0.6, 0.003, 0.09);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + 0.12);
    burst(c, out, t, 2500, 1, 0.3, 0.02);
  },

  crackle(c, out, t) {
    const n = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) {
      burst(c, out, t + Math.random() * 0.22, 1200 + Math.random() * 3800, 6, 0.22 + Math.random() * 0.25, 0.008 + Math.random() * 0.02);
    }
  },

  wind(c, out, t) {
    const n = noise(c);
    const f = c.createBiquadFilter();
    f.type = "bandpass";
    f.Q.value = 1.4;
    f.frequency.setValueAtTime(320, t);
    f.frequency.linearRampToValueAtTime(950, t + 0.8);
    f.frequency.linearRampToValueAtTime(380, t + 1.8);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.3, t + 0.7);
    g.gain.linearRampToValueAtTime(0.0001, t + 1.9);
    n.connect(f).connect(g).connect(out);
    n.start(t, Math.random());
    n.stop(t + 2);
  },

  sun(c, out, t) {
    // Bright bell over a warm major chord.
    [523.25, 659.25, 783.99].forEach((f, i) => tone(c, out, t + i * 0.05, f, 0.12, 1.2));
    [1567.98, 2093].forEach((f, i) => tone(c, out, t + 0.12 + i * 0.08, f, 0.09, 0.9, "triangle"));
  },

  ghost(c, out, t) {
    // A wobbling "ooOOoo".
    for (const detune of [0, 7]) {
      const o = c.createOscillator();
      o.type = "sine";
      o.detune.value = detune * 10;
      o.frequency.setValueAtTime(260, t);
      o.frequency.linearRampToValueAtTime(470, t + 0.55);
      o.frequency.linearRampToValueAtTime(220, t + 1.4);
      const vib = c.createOscillator();
      vib.frequency.value = 6;
      const vd = c.createGain();
      vd.gain.value = 14;
      vib.connect(vd).connect(o.frequency);
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.16, t + 0.35);
      g.gain.linearRampToValueAtTime(0.0001, t + 1.45);
      o.connect(g).connect(out);
      o.start(t);
      vib.start(t);
      o.stop(t + 1.5);
      vib.stop(t + 1.5);
    }
  },
};

const lastPlayed: Partial<Record<SfxName, number>> = {};

/** Play a sound. `minGapMs` drops repeats that come too close together. */
export function playSfx(name: SfxName, { volume = 1, minGapMs = 0 }: { volume?: number; minGapMs?: number } = {}) {
  if (!sfxEnabled()) return;
  const now = performance.now();
  if (minGapMs && now - (lastPlayed[name] ?? -Infinity) < minGapMs) return;
  lastPlayed[name] = now;
  const c = getCtx();
  if (!c || !master || c.state !== "running") {
    // The context may still be resuming after the first click; try once more shortly.
    if (c && master && c.state === "suspended") {
      void c.resume().then(() => c.state === "running" && fire(c, name, volume));
    }
    return;
  }
  fire(c, name, volume);
}

function fire(c: AudioContext, name: SfxName, volume: number) {
  if (!master) return;
  const out = c.createGain();
  out.gain.value = volume;
  out.connect(master);
  SOUNDS[name](c, out, c.currentTime + 0.01);
  window.setTimeout(() => out.disconnect(), 4000);
}

/* ------------------------------------------------------------------ */
/* Ocean ambience · filtered noise with a slow swell                    */
/* ------------------------------------------------------------------ */

/** Starts the ocean bed; returns a function that fades it out. Follows the sfx on/off switch. */
export function startOcean(): () => void {
  const c = getCtx();
  if (!c || !master) return () => {};
  const src = noise(c);
  src.loop = true;
  const filter = c.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 480;
  filter.Q.value = 0.6;
  const drift = c.createOscillator();
  drift.frequency.value = 0.06;
  const driftDepth = c.createGain();
  driftDepth.gain.value = 220;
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
  level.gain.linearRampToValueAtTime(0.13, c.currentTime + 3);
  src.connect(filter).connect(swell).connect(level).connect(master);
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
