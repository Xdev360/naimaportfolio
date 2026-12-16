/**
 * Talks to the ghost. Prefers a Web Worker; if workers are unavailable it runs the same
 * search on the main thread after yielding a frame (with a smaller time budget).
 */
import type { ScoredMove } from "./ai";

export type GhostRequest = { id: number; kind: "move" | "read"; fen: string };
export type GhostResponse =
  | { id: number; kind: "move"; result: ScoredMove | null; error?: undefined }
  | { id: number; kind: "read"; result: ScoredMove[]; error?: undefined }
  | { id: number; kind: "move" | "read"; error: string; result?: undefined };

type Pending = { req: GhostRequest; resolve: (r: GhostResponse) => void; reject: (e: Error) => void };

export type GhostClient = {
  bestMove(fen: string): Promise<ScoredMove | null>;
  read(fen: string): Promise<ScoredMove[]>;
  dispose(): void;
};

export function createGhost(): GhostClient {
  let worker: Worker | null = null;
  let nextId = 1;
  const pending = new Map<number, Pending>();

  try {
    worker = new Worker(new URL("./ghost.worker.ts", import.meta.url), { type: "module" });
    worker.onmessage = (event: MessageEvent<GhostResponse>) => {
      const p = pending.get(event.data.id);
      if (!p) return;
      pending.delete(event.data.id);
      p.resolve(event.data);
    };
    worker.onerror = () => {
      // Worker failed to boot or crashed: answer everything still waiting on the main thread.
      worker?.terminate();
      worker = null;
      const waiting = [...pending.values()];
      pending.clear();
      waiting.forEach((p) => inline(p.req).then(p.resolve, p.reject));
    };
  } catch {
    worker = null;
  }

  async function inline(req: GhostRequest): Promise<GhostResponse> {
    await new Promise((r) => setTimeout(r, 16));
    const ai = await import("./ai");
    return req.kind === "move"
      ? { id: req.id, kind: "move", result: ai.chooseGhostMove(req.fen, { timeMs: 700 }) }
      : { id: req.id, kind: "read", result: ai.readTopMoves(req.fen, 3, { timeMs: 400 }) };
  }

  function ask(kind: GhostRequest["kind"], fen: string): Promise<GhostResponse> {
    const req: GhostRequest = { id: nextId++, kind, fen };
    if (!worker) return inline(req);
    return new Promise<GhostResponse>((resolve, reject) => {
      pending.set(req.id, { req, resolve, reject });
      worker!.postMessage(req);
      // Safety net: if the worker dies silently, fall back after a while.
      setTimeout(() => {
        if (!pending.has(req.id)) return;
        pending.delete(req.id);
        inline(req).then(resolve, reject);
      }, 6000);
    });
  }

  return {
    async bestMove(fen) {
      const res = await ask("move", fen);
      if (res.error !== undefined) throw new Error(res.error);
      return res.kind === "move" ? res.result : null;
    },
    async read(fen) {
      const res = await ask("read", fen);
      if (res.error !== undefined) throw new Error(res.error);
      return res.kind === "read" ? res.result : [];
    },
    dispose() {
      worker?.terminate();
      worker = null;
      pending.forEach((p) => p.reject(new Error("disposed")));
      pending.clear();
    },
  };
}
