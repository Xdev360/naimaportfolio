/**
 * Colour Clash · game engine (pure, no React, no DOM).
 *
 * A Stroop test: the prompt names a colour, four tiles each show a colour WORD
 * drawn in one ink on a background of another colour. The player must pick the
 * tile whose BACKGROUND matches the prompt. Words and inks are chosen to mislead.
 *
 * Every function takes the current time and a random source as arguments so the
 * whole game can be replayed deterministically in tests (see `seededRng`).
 */

/* ------------------------------------------------------------------ */
/* Palette (tile colours from Figma 166:7756; blue added for a 5th)    */
/* ------------------------------------------------------------------ */

export const COLOUR_IDS = ["red", "blue", "green", "yellow", "cyan"] as const;
export type ColourId = (typeof COLOUR_IDS)[number];

/** Inks can be any palette colour, or white (as on the design's "BLUE" tile). */
export type Ink = ColourId | "white";

export const COLOURS: Record<ColourId, { word: string; hex: string }> = {
  red: { word: "RED", hex: "#e8252b" },
  blue: { word: "BLUE", hex: "#2f62d6" },
  green: { word: "GREEN", hex: "#3ba236" },
  yellow: { word: "YELLOW", hex: "#e7c331" },
  cyan: { word: "CYAN", hex: "#4ad2e0" },
};

export const INK_HEX: Record<Ink, string> = {
  ...Object.fromEntries(COLOUR_IDS.map((id) => [id, COLOURS[id].hex])),
  white: "#ffffff",
} as Record<Ink, string>;

const ALL_INKS: Ink[] = [...COLOUR_IDS, "white"];

/** White text is unreadable on the two pale backgrounds; never pair them. */
const UNREADABLE: Partial<Record<ColourId, Ink[]>> = {
  yellow: ["white"],
  cyan: ["white"],
};

/**
 * Prompt-word inks that stay legible (≥ 3:1, large text) on each theme's card.
 * Light card #f8fcfe → red, blue, green. Dark card #17162f → red, green, yellow, cyan.
 */
export const PROMPT_INKS: Record<"light" | "dark", ColourId[]> = {
  light: ["red", "blue", "green"],
  dark: ["red", "green", "yellow", "cyan"],
};

/* ------------------------------------------------------------------ */
/* Tuning                                                              */
/* ------------------------------------------------------------------ */

export const TILE_COUNT = 4;
export const START_LIMIT_MS = 5000;
export const MIN_LIMIT_MS = 1600;
/** Each round keeps this share of the previous round's time (floored at MIN_LIMIT_MS). */
export const LIMIT_DECAY = 0.92;
export const BASE_POINTS = 10;
export const MAX_SPEED_BONUS = 15;

/** Time limit for a 1-based round number: 5s, shrinking ~8% a round, floor 1.6s (reached ~round 15). */
export function roundTimeLimit(round: number): number {
  const ms = START_LIMIT_MS * Math.pow(LIMIT_DECAY, Math.max(0, round - 1));
  return Math.max(MIN_LIMIT_MS, Math.round(ms));
}

/** 10 points for a correct tile, plus up to 15 more the faster it was picked. */
export function pointsFor(limitMs: number, elapsedMs: number): number {
  const left = Math.min(1, Math.max(0, 1 - elapsedMs / limitMs));
  return BASE_POINTS + Math.round(MAX_SPEED_BONUS * left);
}

/* ------------------------------------------------------------------ */
/* Randomness                                                          */
/* ------------------------------------------------------------------ */

/** Returns a float in [0, 1). `Math.random` fits. */
export type Rng = () => number;

/** Small deterministic RNG (mulberry32) for tests and replays. */
export function seededRng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(items: readonly T[], rng: Rng): T {
  return items[Math.floor(rng() * items.length)];
}

function shuffle<T>(items: readonly T[], rng: Rng): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Rounds                                                              */
/* ------------------------------------------------------------------ */

export type Tile = { bg: ColourId; word: ColourId; ink: Ink };

export type Round = {
  /** 1-based. */
  number: number;
  target: ColourId;
  /** Ink of the colour word in the prompt; never the target colour. */
  promptInk: ColourId;
  tiles: Tile[];
  limitMs: number;
};

export type RoundOptions = {
  /** Inks allowed for the prompt word (theme-dependent legibility). Defaults to every colour. */
  promptInks?: readonly ColourId[];
  /** Avoid asking for the same colour twice in a row. */
  previousTarget?: ColourId;
};

/**
 * Builds one round. Guarantees:
 *  - 4 distinct backgrounds, exactly one matches the target;
 *  - no tile's word names its own background, words are distinct, and the target's
 *    name appears as a decoy word on a wrong tile;
 *  - no tile's ink matches its own background or its own word, and (when possible)
 *    a wrong tile is inked in the target colour as a second decoy.
 */
export function makeRound(number: number, rng: Rng, options: RoundOptions = {}): Round {
  const targetPool = COLOUR_IDS.filter((c) => c !== options.previousTarget);
  const target = pick(targetPool, rng);

  const others = shuffle(
    COLOUR_IDS.filter((c) => c !== target),
    rng,
  ).slice(0, TILE_COUNT - 1);
  const bgs = shuffle([target, ...others], rng);

  const words = makeWords(bgs, target, rng);
  const inks = makeInks(bgs, words, target, rng);

  const promptPool = (options.promptInks ?? COLOUR_IDS).filter((c) => c !== target);
  const promptInk = pick(promptPool.length ? promptPool : COLOUR_IDS.filter((c) => c !== target), rng);

  return {
    number,
    target,
    promptInk,
    tiles: bgs.map((bg, i) => ({ bg, word: words[i], ink: inks[i] })),
    limitMs: roundTimeLimit(number),
  };
}

function makeWords(bgs: ColourId[], target: ColourId, rng: Rng): ColourId[] {
  for (let attempt = 0; attempt < 60; attempt++) {
    const words = shuffle(COLOUR_IDS, rng).slice(0, bgs.length);
    if (words.every((w, i) => w !== bgs[i]) && words.includes(target)) return words;
  }
  // Fallback (practically unreachable): rotate the backgrounds by one.
  return bgs.map((_, i) => bgs[(i + 1) % bgs.length]);
}

function inkOptions(bg: ColourId, word: ColourId): Ink[] {
  return ALL_INKS.filter((ink) => ink !== bg && ink !== word && !UNREADABLE[bg]?.includes(ink));
}

function makeInks(bgs: ColourId[], words: ColourId[], target: ColourId, rng: Rng): Ink[] {
  for (let attempt = 0; attempt < 60; attempt++) {
    const inks = bgs.map((bg, i) => pick(inkOptions(bg, words[i]), rng));
    if (inks.some((ink, i) => ink === target && bgs[i] !== target)) return inks;
  }
  return bgs.map((bg, i) => pick(inkOptions(bg, words[i]), rng));
}

export function correctIndex(round: Round): number {
  return round.tiles.findIndex((t) => t.bg === round.target);
}

/* ------------------------------------------------------------------ */
/* Game state                                                          */
/* ------------------------------------------------------------------ */

export type EndReason = "wrong" | "timeout";

export type GameState = {
  phase: "ready" | "playing" | "over";
  /** Identifies a run (start timestamp); used to record each run exactly once. */
  runId: number;
  round: Round | null;
  roundStartedAt: number;
  score: number;
  streak: number;
  /** Points from the last correct answer (for the pop / announcement). */
  lastPoints: number;
  end: null | {
    reason: EndReason;
    round: number;
    /** Tile the player picked (null on timeout). */
    picked: number | null;
    correct: number;
    /** When the run ended (same clock as `now`). */
    at: number;
  };
};

export const initialState: GameState = {
  phase: "ready",
  runId: 0,
  round: null,
  roundStartedAt: 0,
  score: 0,
  streak: 0,
  lastPoints: 0,
  end: null,
};

export function startGame(now: number, rng: Rng, options: RoundOptions = {}): GameState {
  return {
    ...initialState,
    phase: "playing",
    runId: now,
    round: makeRound(1, rng, options),
    roundStartedAt: now,
  };
}

export function timeLeftMs(state: GameState, now: number): number {
  if (!state.round) return 0;
  const at = state.end ? state.end.at : state.phase === "playing" ? now : state.roundStartedAt;
  return Math.max(0, state.round.limitMs - (at - state.roundStartedAt));
}

function endGame(state: GameState, reason: EndReason, picked: number | null, now: number): GameState {
  const round = state.round!;
  return {
    ...state,
    phase: "over",
    end: { reason, round: round.number, picked, correct: correctIndex(round), at: now },
  };
}

/** Ends the run if the current round's time is up. */
export function tick(state: GameState, now: number): GameState {
  if (state.phase !== "playing" || !state.round) return state;
  return now - state.roundStartedAt >= state.round.limitMs ? endGame(state, "timeout", null, now) : state;
}

/** The player picks a tile (0-based). Correct → next round; wrong → game over. */
export function answer(
  state: GameState,
  tileIndex: number,
  now: number,
  rng: Rng,
  options: Omit<RoundOptions, "previousTarget"> = {},
): GameState {
  if (state.phase !== "playing" || !state.round) return state;
  const round = state.round;
  if (tileIndex < 0 || tileIndex >= round.tiles.length) return state;

  const elapsed = now - state.roundStartedAt;
  if (elapsed >= round.limitMs) return endGame(state, "timeout", null, now);
  if (round.tiles[tileIndex].bg !== round.target) return endGame(state, "wrong", tileIndex, now);

  const points = pointsFor(round.limitMs, elapsed);
  return {
    ...state,
    score: state.score + points,
    streak: state.streak + 1,
    lastPoints: points,
    round: makeRound(round.number + 1, rng, { ...options, previousTarget: round.target }),
    roundStartedAt: now,
  };
}

/* ------------------------------------------------------------------ */
/* This-device leaderboard (pure helpers; storage lives in the UI)     */
/* ------------------------------------------------------------------ */

export type Run = {
  id: number;
  name: string;
  score: number;
  streak: number;
  round: number;
  /** Epoch ms when the run ended. */
  at: number;
};

export const BOARD_SIZE = 5;
export const DEFAULT_NAME = "You";
export const NAME_MAX = 16;

export function cleanName(name: string): string {
  const trimmed = name.replace(/\s+/g, " ").trim().slice(0, NAME_MAX);
  return trimmed || DEFAULT_NAME;
}

/** Highest score first; ties go to the earlier run. */
export function rankRuns(runs: Run[], size = BOARD_SIZE): Run[] {
  return [...runs].sort((a, b) => b.score - a.score || a.at - b.at).slice(0, size);
}

export function addRun(board: Run[], run: Run, size = BOARD_SIZE): Run[] {
  return rankRuns([...board.filter((r) => r.id !== run.id), run], size);
}

export function renameRun(board: Run[], id: number, name: string): Run[] {
  return board.map((r) => (r.id === id ? { ...r, name: cleanName(name) } : r));
}

/** Parses stored JSON defensively; anything malformed is dropped. */
export function parseRuns(raw: string | null): Run[] {
  if (!raw) return [];
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    const runs = data.filter(
      (r): r is Run =>
        !!r &&
        typeof r === "object" &&
        typeof r.id === "number" &&
        typeof r.name === "string" &&
        typeof r.score === "number" &&
        typeof r.streak === "number" &&
        typeof r.round === "number" &&
        typeof r.at === "number",
    );
    return rankRuns(runs.map((r) => ({ ...r, name: cleanName(r.name) })));
  } catch {
    return [];
  }
}

export function runFromState(state: GameState, name: string, at: number): Run | null {
  if (state.phase !== "over" || !state.end) return null;
  return { id: state.runId, name: cleanName(name), score: state.score, streak: state.streak, round: state.end.round, at };
}
