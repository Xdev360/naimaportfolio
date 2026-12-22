/**
 * The Eternal Match winner log, client side.
 *
 * Every finished match is kept in localStorage. It is also sent to /api/champion, which replays the moves
 * and adds the result to a log shared by every visitor when a KV store is connected (see README).
 * Without one, the site shows the local list and calls it "Your record".
 */
import { outcomeOf, type Side } from "@/components/games/eternal-match/engine/game";
import type { Chess } from "chess.js";

export type Winner = "visitor" | "computer" | "draw";
export type MatchResult = { winner: Winner; moves: number; at: number };
export type ChampionData = { shared: boolean; results: MatchResult[] };

export const CHAMPION_EVENT = "champion-updated";
const KEY = "eternal-match:results";
const KEEP = 20;

type LocalResult = MatchResult & { id: number };

export function winnerOf(chess: Chess, visitorSide: Side): Winner | null {
  const o = outcomeOf(chess);
  if (o.kind === "playing") return null;
  return o.kind === "checkmate" ? (o.winner === visitorSide ? "visitor" : "computer") : "draw";
}

export function isMatchResult(v: unknown): v is MatchResult {
  const r = v as MatchResult | null;
  return !!r && ["visitor", "computer", "draw"].includes(r.winner) && Number.isFinite(r.moves) && Number.isFinite(r.at);
}

export function localResults(): LocalResult[] {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v) ? (v.filter(isMatchResult) as LocalResult[]) : [];
  } catch {
    return [];
  }
}

/** Log a finished match once. `id` is the match's start time. */
export async function recordMatch(chess: Chess, side: Side, id: number) {
  const winner = winnerOf(chess, side);
  if (!winner) return;
  const list = localResults();
  if (list.some((r) => r.id === id)) return;
  const history = chess.history();
  try {
    localStorage.setItem(KEY, JSON.stringify([{ id, winner, moves: history.length, at: Date.now() }, ...list].slice(0, KEEP)));
  } catch {}
  try {
    await fetch("/api/champion", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ side, moves: history }),
    });
  } catch {}
  window.dispatchEvent(new Event(CHAMPION_EVENT));
}

export async function loadChampion(): Promise<ChampionData> {
  try {
    const res = await fetch("/api/champion", { cache: "no-store" });
    const data = (await res.json()) as Partial<ChampionData>;
    if (res.ok && data.shared && Array.isArray(data.results)) return { shared: true, results: data.results.filter(isMatchResult) };
  } catch {}
  return { shared: false, results: localResults() };
}
