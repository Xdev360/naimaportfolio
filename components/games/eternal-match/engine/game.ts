/**
 * Game helpers for The Eternal Match: persistence, square/move wording, results.
 * Pure module (localStorage access is guarded and only used from effects).
 */
import { Chess, type Color, type Move, type PieceSymbol, type Square } from "chess.js";

export type Side = Color; // "w" = Team Skypiea, "b" = Team Thriller Bark

/* ------------------------------------------------------------------ */
/* Persistence · "the eternal match" survives a reload                 */
/* ------------------------------------------------------------------ */

export const STORAGE_KEY = "eternal-match:v1";

export type SavedMatch = {
  v: 1;
  side: Side;
  /** Moves in SAN, from the starting position. */
  moves: string[];
  startedAt: number;
};

export function loadMatch(): SavedMatch | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as Partial<SavedMatch>;
    if (data.v !== 1 || (data.side !== "w" && data.side !== "b") || !Array.isArray(data.moves)) return null;
    return { v: 1, side: data.side, moves: data.moves.filter((m) => typeof m === "string"), startedAt: data.startedAt ?? Date.now() };
  } catch {
    return null;
  }
}

export function saveMatch(match: SavedMatch) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(match));
  } catch {}
}

export function clearMatch() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {}
}

/** Replay saved SAN moves; stops at the first move that no longer parses. */
export function replay(moves: string[]): Chess {
  const chess = new Chess();
  for (const san of moves) {
    try {
      chess.move(san);
    } catch {
      break;
    }
  }
  return chess;
}

/* ------------------------------------------------------------------ */
/* Board geometry                                                      */
/* ------------------------------------------------------------------ */

export const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"] as const;

/** Squares in display order (top-left first) for the given orientation. */
export function displaySquares(side: Side): Square[] {
  const ranks = side === "w" ? [8, 7, 6, 5, 4, 3, 2, 1] : [1, 2, 3, 4, 5, 6, 7, 8];
  const files = side === "w" ? FILES : [...FILES].reverse();
  return ranks.flatMap((r) => files.map((f) => `${f}${r}` as Square));
}

export function isLightSquare(sq: Square): boolean {
  const file = sq.charCodeAt(0) - 96; // a = 1
  const rank = Number(sq[1]);
  return (file + rank) % 2 === 1;
}

/* ------------------------------------------------------------------ */
/* Words                                                               */
/* ------------------------------------------------------------------ */

export const PIECE_NAME: Record<PieceSymbol, string> = {
  p: "pawn",
  n: "knight",
  b: "bishop",
  r: "rook",
  q: "queen",
  k: "king",
};

export const COLOR_NAME: Record<Side, string> = { w: "white", b: "black" };

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Accessible name for a square: "e4, white pawn" / "e5, empty". */
export function squareName(chess: Chess, sq: Square): string {
  const piece = chess.get(sq);
  return piece ? `${sq}, ${COLOR_NAME[piece.color]} ${PIECE_NAME[piece.type]}` : `${sq}, empty`;
}

type MoveLike = Pick<Move, "from" | "to" | "piece" | "captured" | "promotion" | "san">;

/** Headline for the pick card: "Bishop b5 → a4", "Bishop b5 × c6", "Pawn e7 → e8 = Queen". */
export function moveHeadline(m: MoveLike): string {
  if (m.san.startsWith("O-O-O")) return "Castle queenside";
  if (m.san.startsWith("O-O")) return "Castle kingside";
  const arrow = m.captured ? "×" : "→";
  const promo = m.promotion ? ` = ${cap(PIECE_NAME[m.promotion])}` : "";
  return `${cap(PIECE_NAME[m.piece])} ${m.from} ${arrow} ${m.to}${promo}`;
}

/** Sentence for the live region: "You played bishop b5 to a4, taking a knight. Check." */
export function spokenMove(m: MoveLike, who: "You" | "The ghost"): string {
  let text: string;
  if (m.san.startsWith("O-O-O")) text = `${who} castled queenside`;
  else if (m.san.startsWith("O-O")) text = `${who} castled kingside`;
  else {
    text = `${who} played ${PIECE_NAME[m.piece]} ${m.from} to ${m.to}`;
    if (m.captured) text += `, taking a ${PIECE_NAME[m.captured]}`;
    if (m.promotion) text += `, promoting to a ${PIECE_NAME[m.promotion]}`;
  }
  if (m.san.endsWith("#")) text += ". Checkmate";
  else if (m.san.endsWith("+")) text += ". Check";
  return `${text}.`;
}

/** "1. e4 e5   2. Nf3 Nc6" pairs. */
export function movePairs(history: string[]): { n: number; white?: string; black?: string }[] {
  const pairs: { n: number; white?: string; black?: string }[] = [];
  for (let i = 0; i < history.length; i += 2) {
    pairs.push({ n: i / 2 + 1, white: history[i], black: history[i + 1] });
  }
  return pairs;
}

/* ------------------------------------------------------------------ */
/* Results                                                             */
/* ------------------------------------------------------------------ */

export type Outcome =
  | { kind: "playing" }
  | { kind: "checkmate"; winner: Side }
  | { kind: "stalemate" }
  | { kind: "draw"; reason: "insufficient material" | "threefold repetition" | "the fifty-move rule" };

export function outcomeOf(chess: Chess): Outcome {
  if (chess.isCheckmate()) return { kind: "checkmate", winner: chess.turn() === "w" ? "b" : "w" };
  if (chess.isStalemate()) return { kind: "stalemate" };
  if (chess.isInsufficientMaterial()) return { kind: "draw", reason: "insufficient material" };
  if (chess.isThreefoldRepetition()) return { kind: "draw", reason: "threefold repetition" };
  if (chess.isDrawByFiftyMoves()) return { kind: "draw", reason: "the fifty-move rule" };
  return { kind: "playing" };
}
