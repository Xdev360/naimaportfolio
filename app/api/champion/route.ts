import { createHash } from "node:crypto";
import { Chess } from "chess.js";
import { NextResponse } from "next/server";
import { isMatchResult, winnerOf, type MatchResult } from "@/lib/champion";

/**
 * The shared winner log for The Eternal Match, kept in Vercel KV / Upstash Redis over its REST API.
 * Connecting a store in the Vercel dashboard sets the two variables below; without them GET answers
 * { shared: false } and the site falls back to each visitor's own record.
 *
 * A result is never taken on trust: the browser sends the moves, and the winner is worked out by replaying
 * them here. Each match can be logged once, each visitor 5 times per 10 minutes, and the site 500 times a day.
 */
export const dynamic = "force-dynamic";

const REST_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const REST_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

const LOG_KEY = "champion:log";
const KEEP = 20;
const SHOW = 6;
const MAX_BODY = 8_000;
const MAX_PLIES = 600;
const PER_VISITOR = 5;
const VISITOR_WINDOW_S = 600;
const PER_DAY = 500;
const DAY_S = 86_400;

type Command = (string | number)[];

async function redis(commands: Command[]): Promise<unknown[]> {
  const res = await fetch(`${REST_URL!.replace(/\/$/, "")}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${REST_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(commands),
    cache: "no-store",
    signal: AbortSignal.timeout(4000),
  });
  if (!res.ok) throw new Error(`KV answered ${res.status}`);
  const out = (await res.json()) as { result?: unknown; error?: string }[];
  return out.map((r) => {
    if (r.error) throw new Error(r.error);
    return r.result;
  });
}

const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
const sha = (s: string) => createHash("sha256").update(s).digest("hex").slice(0, 32);

export async function GET() {
  if (!REST_URL || !REST_TOKEN) return json({ shared: false, results: [] });
  try {
    const [rows] = await redis([["LRANGE", LOG_KEY, 0, SHOW - 1]]);
    const results = (rows as string[]).flatMap((row) => {
      try {
        const r: unknown = JSON.parse(row);
        return isMatchResult(r) ? [r] : [];
      } catch {
        return [];
      }
    });
    return json({ shared: true, results });
  } catch {
    return json({ shared: false, results: [] }, 502);
  }
}

/** The finished game, or null if the moves are not one complete legal game of chess. */
function replayStrict(side: unknown, moves: unknown): MatchResult | null {
  if ((side !== "w" && side !== "b") || !Array.isArray(moves) || moves.length < 4 || moves.length > MAX_PLIES) return null;
  const chess = new Chess();
  for (const san of moves) {
    // Nothing may be played after the game has ended.
    if (typeof san !== "string" || san.length > 10 || winnerOf(chess, side)) return null;
    try {
      chess.move(san);
    } catch {
      return null;
    }
  }
  const winner = winnerOf(chess, side);
  return winner && { winner, moves: moves.length, at: Date.now() };
}

export async function POST(request: Request) {
  if (!REST_URL || !REST_TOKEN) return json({ saved: false, reason: "no shared log is connected" });

  // Only this site's own pages may write.
  const origin = request.headers.get("origin");
  let sameSite = false;
  try {
    sameSite = !!origin && new URL(origin).host === request.headers.get("host");
  } catch {}
  if (!sameSite) return json({ error: "Not allowed." }, 403);

  const text = await request.text();
  if (text.length > MAX_BODY) return json({ error: "Too large." }, 413);
  let body: { side?: unknown; moves?: unknown } | null;
  try {
    body = JSON.parse(text);
  } catch {
    return json({ error: "Invalid request." }, 400);
  }

  try {
    // The address is only kept as a hash, and only for ten minutes.
    const ip = request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
    const visitorKey = `champion:rl:${sha(ip)}`;
    const dayKey = `champion:day:${new Date().toISOString().slice(0, 10)}`;
    const [, visitorCount] = await redis([
      ["SET", visitorKey, 0, "EX", VISITOR_WINDOW_S, "NX"],
      ["INCR", visitorKey],
    ]);
    if (Number(visitorCount) > PER_VISITOR) return json({ error: "Too many results. Try again in a few minutes." }, 429);

    const result = replayStrict(body?.side, body?.moves);
    if (!result) return json({ error: "That is not a finished game." }, 422);

    const gameKey = `champion:game:${sha(`${body!.side}:${(body!.moves as string[]).join(" ")}`)}`;
    const [fresh, , dayCount] = await redis([
      ["SET", gameKey, 1, "EX", DAY_S * 30, "NX"],
      ["SET", dayKey, 0, "EX", DAY_S * 2, "NX"],
      ["INCR", dayKey],
    ]);
    if (fresh !== "OK") return json({ saved: false, reason: "already logged" });
    if (Number(dayCount) > PER_DAY) return json({ error: "The log is full for today." }, 429);

    await redis([
      ["LPUSH", LOG_KEY, JSON.stringify(result)],
      ["LTRIM", LOG_KEY, 0, KEEP - 1],
    ]);
    return json({ saved: true });
  } catch {
    return json({ error: "The log could not be reached." }, 502);
  }
}
