/**
 * The ghost · a small chess engine on top of chess.js.
 * Negamax + alpha-beta, iterative deepening (to depth 3), capture-only quiescence,
 * material + piece-square tables (Michniewski's "simplified evaluation function").
 *
 * Pure module: no DOM, no React. Runs inside a Web Worker (ghost.worker.ts),
 * or on the main thread as a fallback.
 */
import { Chess, type Move, type PieceSymbol, type Square } from "chess.js";

export const MATE = 100_000;
const INF = 1_000_000;

export type ScoredMove = {
  san: string;
  from: Square;
  to: Square;
  promotion?: PieceSymbol;
  /** Centipawns from the point of view of the side to move in the analysed position. */
  score: number;
  /** False when alpha-beta only proved an upper bound for this move. */
  exact: boolean;
};

export type AnalyseOptions = {
  /** Deepest full-width search (plies). */
  maxDepth: number;
  /** Stop deepening once this many ms have passed; the last finished depth wins. */
  timeMs: number;
  /** Root moves within this many centipawns of the best get exact scores. */
  margin: number;
};

/* ------------------------------------------------------------------ */
/* Evaluation                                                          */
/* ------------------------------------------------------------------ */

const VALUE: Record<PieceSymbol, number> = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };

// Tables are written from White's side, index 0 = a8 … 63 = h1 (same order as chess.board()).
// prettier-ignore
const PST: Record<PieceSymbol | "kEnd", number[]> = {
  p: [
     0,  0,  0,  0,  0,  0,  0,  0,
    50, 50, 50, 50, 50, 50, 50, 50,
    10, 10, 20, 30, 30, 20, 10, 10,
     5,  5, 10, 25, 25, 10,  5,  5,
     0,  0,  0, 20, 20,  0,  0,  0,
     5, -5,-10,  0,  0,-10, -5,  5,
     5, 10, 10,-20,-20, 10, 10,  5,
     0,  0,  0,  0,  0,  0,  0,  0,
  ],
  n: [
    -50,-40,-30,-30,-30,-30,-40,-50,
    -40,-20,  0,  0,  0,  0,-20,-40,
    -30,  0, 10, 15, 15, 10,  0,-30,
    -30,  5, 15, 20, 20, 15,  5,-30,
    -30,  0, 15, 20, 20, 15,  0,-30,
    -30,  5, 10, 15, 15, 10,  5,-30,
    -40,-20,  0,  5,  5,  0,-20,-40,
    -50,-40,-30,-30,-30,-30,-40,-50,
  ],
  b: [
    -20,-10,-10,-10,-10,-10,-10,-20,
    -10,  0,  0,  0,  0,  0,  0,-10,
    -10,  0,  5, 10, 10,  5,  0,-10,
    -10,  5,  5, 10, 10,  5,  5,-10,
    -10,  0, 10, 10, 10, 10,  0,-10,
    -10, 10, 10, 10, 10, 10, 10,-10,
    -10,  5,  0,  0,  0,  0,  5,-10,
    -20,-10,-10,-10,-10,-10,-10,-20,
  ],
  r: [
     0,  0,  0,  0,  0,  0,  0,  0,
     5, 10, 10, 10, 10, 10, 10,  5,
    -5,  0,  0,  0,  0,  0,  0, -5,
    -5,  0,  0,  0,  0,  0,  0, -5,
    -5,  0,  0,  0,  0,  0,  0, -5,
    -5,  0,  0,  0,  0,  0,  0, -5,
    -5,  0,  0,  0,  0,  0,  0, -5,
     0,  0,  0,  5,  5,  0,  0,  0,
  ],
  q: [
    -20,-10,-10, -5, -5,-10,-10,-20,
    -10,  0,  0,  0,  0,  0,  0,-10,
    -10,  0,  5,  5,  5,  5,  0,-10,
     -5,  0,  5,  5,  5,  5,  0, -5,
      0,  0,  5,  5,  5,  5,  0, -5,
    -10,  5,  5,  5,  5,  5,  0,-10,
    -10,  0,  5,  0,  0,  0,  0,-10,
    -20,-10,-10, -5, -5,-10,-10,-20,
  ],
  k: [
    -30,-40,-40,-50,-50,-40,-40,-30,
    -30,-40,-40,-50,-50,-40,-40,-30,
    -30,-40,-40,-50,-50,-40,-40,-30,
    -30,-40,-40,-50,-50,-40,-40,-30,
    -20,-30,-30,-40,-40,-30,-30,-20,
    -10,-20,-20,-20,-20,-20,-20,-10,
     20, 20,  0,  0,  0,  0, 20, 20,
     20, 30, 10,  0,  0, 10, 30, 20,
  ],
  kEnd: [
    -50,-40,-30,-20,-20,-30,-40,-50,
    -30,-20,-10,  0,  0,-10,-20,-30,
    -30,-10, 20, 30, 30, 20,-10,-30,
    -30,-10, 30, 40, 40, 30,-10,-30,
    -30,-10, 30, 40, 40, 30,-10,-30,
    -30,-10, 20, 30, 30, 20,-10,-30,
    -30,-30,  0,  0,  0,  0,-30,-30,
    -50,-30,-30,-30,-30,-30,-30,-50,
  ],
};

/* ------------------------------------------------------------------ */
/* Position adapter                                                    */
/* ------------------------------------------------------------------ */
/*
 * chess.js's public `moves({ verbose: true })` builds SAN and FEN strings for every
 * move, which is far too slow for a search. Its internal 0x88 generator is ~20× faster,
 * so the search uses it when present and falls back to the public API otherwise.
 */

type Cell = { type: PieceSymbol; color: "w" | "b" } | undefined;
type SearchMove = {
  piece: PieceSymbol;
  captured?: PieceSymbol;
  promotion?: PieceSymbol;
  ref: unknown;
};
type Position = {
  moves(): SearchMove[];
  make(m: SearchMove): void;
  undo(): void;
  /** 64 cells, a8 … h1. */
  cells(): Cell[];
  turn(): "w" | "b";
  inCheck(): boolean;
  drawn(): boolean;
};

type ChessInternals = {
  _moves: (o?: { legal?: boolean }) => {
    from: number;
    to: number;
    piece: PieceSymbol;
    captured?: PieceSymbol;
    promotion?: PieceSymbol;
  }[];
  _makeMove: (m: unknown) => void;
  _undoMove: () => unknown;
  _board: Cell[];
  _halfMoves: number;
};

function hasInternals(chess: Chess): boolean {
  const c = chess as unknown as Partial<ChessInternals>;
  return (
    typeof c._moves === "function" &&
    typeof c._makeMove === "function" &&
    typeof c._undoMove === "function" &&
    Array.isArray(c._board) &&
    c._board.length === 128
  );
}

function position(chess: Chess): Position {
  if (hasInternals(chess)) {
    const c = chess as unknown as ChessInternals;
    return {
      moves: () =>
        c._moves({ legal: true }).map((m) => ({ piece: m.piece, captured: m.captured, promotion: m.promotion, ref: m })),
      make: (m) => c._makeMove(m.ref),
      undo: () => void c._undoMove(),
      cells: () => {
        const out: Cell[] = new Array(64);
        for (let i = 0; i < 64; i++) out[i] = c._board[((i >> 3) << 4) | (i & 7)];
        return out;
      },
      turn: () => chess.turn(),
      inCheck: () => chess.inCheck(),
      drawn: () => c._halfMoves >= 100 || chess.isInsufficientMaterial(),
    };
  }
  return {
    moves: () =>
      chess.moves({ verbose: true }).map((m) => ({ piece: m.piece, captured: m.captured, promotion: m.promotion, ref: m })),
    make: (m) => {
      const mv = m.ref as Move;
      chess.move({ from: mv.from, to: mv.to, promotion: mv.promotion });
    },
    undo: () => void chess.undo(),
    cells: () => chess.board().flat().map((p) => (p ? { type: p.type, color: p.color } : undefined)),
    turn: () => chess.turn(),
    inCheck: () => chess.inCheck(),
    drawn: () => chess.isDrawByFiftyMoves() || chess.isInsufficientMaterial(),
  };
}

/** Static evaluation in centipawns, from the side to move's point of view. */
function evaluateCells(cells: Cell[], turn: "w" | "b"): number {
  let white = 0;
  let black = 0;
  let whiteHeavy = 0; // non-pawn, non-king material, to detect the endgame
  let blackHeavy = 0;
  let queens = 0;

  for (let i = 0; i < 64; i++) {
    const sq = cells[i];
    if (!sq || sq.type === "p" || sq.type === "k") continue;
    if (sq.type === "q") queens++;
    if (sq.color === "w") whiteHeavy += VALUE[sq.type];
    else blackHeavy += VALUE[sq.type];
  }
  const endgame = queens === 0 || (whiteHeavy <= 1300 && blackHeavy <= 1300);

  for (let i = 0; i < 64; i++) {
    const sq = cells[i];
    if (!sq) continue;
    const table = sq.type === "k" && endgame ? PST.kEnd : PST[sq.type];
    if (sq.color === "w") white += VALUE[sq.type] + table[i];
    else black += VALUE[sq.type] + table[(7 - (i >> 3)) * 8 + (i & 7)];
  }
  const score = white - black;
  return turn === "w" ? score : -score;
}

export function evaluate(chess: Chess): number {
  const pos = position(chess);
  return evaluateCells(pos.cells(), pos.turn());
}

/* ------------------------------------------------------------------ */
/* Search                                                              */
/* ------------------------------------------------------------------ */

class Timeout extends Error {}

function orderKey(m: SearchMove): number {
  // MVV-LVA for captures, then promotions, then quiet moves.
  let key = 0;
  if (m.captured) key += 10 * VALUE[m.captured] - VALUE[m.piece] + 1000;
  if (m.promotion) key += VALUE[m.promotion];
  return key;
}

function ordered<T extends SearchMove>(moves: T[]): T[] {
  return moves.sort((a, b) => orderKey(b) - orderKey(a));
}

type Ctx = { pos: Position; deadline: number; nodes: number };

function tick(ctx: Ctx) {
  ctx.nodes++;
  if ((ctx.nodes & 255) === 0 && Date.now() > ctx.deadline) throw new Timeout();
}

function quiesce(ctx: Ctx, alpha: number, beta: number, qDepth: number): number {
  tick(ctx);
  const stand = evaluateCells(ctx.pos.cells(), ctx.pos.turn());
  if (stand >= beta) return beta;
  if (stand > alpha) alpha = stand;
  if (qDepth >= 4) return alpha;

  const captures = ordered(ctx.pos.moves().filter((m) => m.captured || m.promotion));
  for (const m of captures) {
    ctx.pos.make(m);
    const score = -quiesce(ctx, -beta, -alpha, qDepth + 1);
    ctx.pos.undo();
    if (score >= beta) return beta;
    if (score > alpha) alpha = score;
  }
  return alpha;
}

function negamax(ctx: Ctx, depth: number, alpha: number, beta: number, ply: number): number {
  tick(ctx);
  const moves = ctx.pos.moves();
  if (moves.length === 0) return ctx.pos.inCheck() ? -MATE + ply : 0;
  if (ctx.pos.drawn()) return 0;
  if (depth === 0) return quiesce(ctx, alpha, beta, 0);

  let best = -INF;
  for (const m of ordered(moves)) {
    ctx.pos.make(m);
    const score = -negamax(ctx, depth - 1, -beta, -alpha, ply + 1);
    ctx.pos.undo();
    if (score > best) best = score;
    if (score > alpha) alpha = score;
    if (alpha >= beta) break;
  }
  return best;
}

type RootMove = SearchMove & { san: string; from: Square; to: Square };

/**
 * Score every legal move in `fen` for the side to move, best first.
 * Moves within `margin` of the best get exact scores; the rest are upper bounds.
 */
export function analyse(fen: string, { maxDepth, timeMs, margin }: AnalyseOptions): ScoredMove[] {
  const chess = new Chess(fen);
  const pos = position(chess);
  // Public API once at the root, for SAN; matched to the fast moves by from/to/promotion.
  const verbose = chess.moves({ verbose: true });
  const fast = pos.moves();
  const toAlg = (n: number) => (("abcdefgh"[n & 7] + (8 - (n >> 4))) as Square);
  const rootMoves: RootMove[] = verbose.map((v, i) => {
    const match =
      fast.find((f) => {
        const r = f.ref as { from: unknown; to: unknown; promotion?: PieceSymbol };
        const from = typeof r.from === "number" ? toAlg(r.from) : r.from;
        const to = typeof r.to === "number" ? toAlg(r.to) : r.to;
        return from === v.from && to === v.to && f.promotion === v.promotion;
      }) ?? fast[i];
    return { ...match, san: v.san, from: v.from, to: v.to };
  });
  if (rootMoves.length === 0) return [];

  const ctx: Ctx = { pos, deadline: Date.now() + timeMs, nodes: 0 };
  let order = ordered(rootMoves);
  let result: ScoredMove[] = order.map((m) => ({
    san: m.san,
    from: m.from,
    to: m.to,
    promotion: m.promotion,
    score: 0,
    exact: false,
  }));

  for (let depth = 1; depth <= maxDepth; depth++) {
    const scored: { move: RootMove; score: number; exact: boolean }[] = [];
    let best = -INF;
    try {
      for (const m of order) {
        // Window floor sits `margin` below the best so near-equal moves are scored exactly.
        const floor = best === -INF ? -INF : best - margin - 1;
        pos.make(m);
        const score = -negamax(ctx, depth - 1, -INF, -floor, 1);
        pos.undo();
        scored.push({ move: m, score, exact: score > floor });
        if (score > best) best = score;
      }
    } catch (err) {
      if (!(err instanceof Timeout)) throw err;
      // The root Chess was built from a FEN, so its history is only the search's own moves.
      while (chess.history().length > 0) pos.undo();
      if (depth > 1) break; // keep the last finished depth
      return result; // depth 1 never finished: static order, no scores
    }
    scored.sort((a, b) => b.score - a.score);
    order = scored.map((s) => s.move);
    result = scored.map(({ move, score, exact }) => ({
      san: move.san,
      from: move.from,
      to: move.to,
      promotion: move.promotion,
      score,
      exact,
    }));
    // A forced mate was found: deeper search won't change the verdict.
    if (result[0].score > MATE - 1000) break;
  }
  return result;
}

/**
 * The ghost's move: the best move, picked at random among moves that score
 * within `margin` centipawns of it, so it doesn't play the same game twice.
 */
export function chooseGhostMove(
  fen: string,
  options: Partial<AnalyseOptions> = {},
  random: () => number = Math.random,
): ScoredMove | null {
  const opts: AnalyseOptions = { maxDepth: 3, timeMs: 1500, margin: 18, ...options };
  const scored = analyse(fen, opts);
  if (scored.length === 0) return null;
  const best = scored[0].score;
  const near = scored.filter((s) => s.exact && s.score >= best - opts.margin);
  const pool = near.length > 0 ? near : [scored[0]];
  return pool[Math.floor(random() * pool.length)] ?? scored[0];
}

/**
 * The ghost's read of the position for the side to move: its top `count` candidates,
 * all with exact scores.
 */
export function readTopMoves(fen: string, count = 3, options: Partial<AnalyseOptions> = {}): ScoredMove[] {
  const opts: AnalyseOptions = { maxDepth: 3, timeMs: 900, margin: 400, ...options };
  return analyse(fen, opts)
    .filter((m, i) => i === 0 || m.exact)
    .slice(0, count);
}

/* ------------------------------------------------------------------ */
/* Presentation helpers (still pure)                                   */
/* ------------------------------------------------------------------ */

/** "+0.4", "−1.2", "M3", "−M2" from a centipawn score. */
export function formatScore(score: number): string {
  if (Math.abs(score) > MATE - 1000) {
    const plies = MATE - Math.abs(score);
    const moves = Math.max(1, Math.ceil(plies / 2));
    return `${score > 0 ? "" : "−"}M${moves}`;
  }
  const pawns = score / 100;
  if (Math.abs(pawns) < 0.05) return "0.0";
  return `${pawns > 0 ? "+" : "−"}${Math.abs(pawns).toFixed(1)}`;
}

/** Rough chance of winning (0–1) for a centipawn score, the usual logistic curve. */
export function winChance(score: number): number {
  if (score > MATE - 1000) return 1;
  if (score < -(MATE - 1000)) return 0;
  return 1 / (1 + Math.pow(10, -score / 400));
}
