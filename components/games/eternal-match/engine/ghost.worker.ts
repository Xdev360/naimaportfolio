/// <reference lib="webworker" />
/**
 * The ghost thinks off the main thread so the board never freezes.
 * Messages: { id, kind: "move" | "read", fen } → { id, kind, result }.
 */
import { chooseGhostMove, readTopMoves } from "./ai";
import type { GhostRequest, GhostResponse } from "./ghostClient";

const ctx = self as unknown as DedicatedWorkerGlobalScope;

ctx.onmessage = (event: MessageEvent<GhostRequest>) => {
  const { id, kind, fen } = event.data;
  let response: GhostResponse;
  try {
    response =
      kind === "move"
        ? { id, kind, result: chooseGhostMove(fen) }
        : { id, kind, result: readTopMoves(fen, 3) };
  } catch (err) {
    response = { id, kind, error: err instanceof Error ? err.message : String(err) };
  }
  ctx.postMessage(response);
};
