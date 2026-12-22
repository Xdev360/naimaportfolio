"use client";

import { Chess, type PieceSymbol, type Square } from "chess.js";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { buttonClass } from "@/components/ui";
import { recordMatch } from "@/lib/champion";
import Board, { type Target } from "./Board";
import { Backdrop, GameBar } from "./Chrome";
import ChooseSide from "./ChooseSide";
import { TEAM, eternalMatchCopy as copy } from "./content";
import type { ScoredMove } from "./engine/ai";
import {
  PIECE_NAME,
  clearMatch,
  loadMatch,
  moveHeadline,
  outcomeOf,
  replay,
  saveMatch,
  spokenMove,
  type Side,
} from "./engine/game";
import { createGhost, type GhostClient } from "./engine/ghostClient";
import { Clock, GhostRead, LockedCard, MoveLog, OverCard, PickCard, Teams, formatClock } from "./Panel";
import "./eternal-match.css";

/** How long the "Vote locked" card (10.4) shows before the ghost starts thinking. */
const LOCK_MS = 1100;
/** The ghost never answers faster than this (plus a little jitter), so it feels like a turn. */
const MIN_THINK_MS = 900;

type Phase = "loading" | "choose" | "idle" | "locked" | "thinking" | "over";

/**
 * Game 002 · The Eternal Match.
 * Flow mirrors the design: choose a side (10.1) → the board (10.2) → pick a move (10.3)
 * → vote locked (10.4) → the ghost replies. The match persists in localStorage.
 */
export default function EternalMatch() {
  const chessRef = useRef<Chess>(new Chess());
  const ghostRef = useRef<GhostClient | null>(null);
  const genRef = useRef(0); // bumps on New match / unmount; stale ghost replies are dropped
  const timers = useRef<number[]>([]);
  const boardRef = useRef<HTMLDivElement>(null);
  const startedAtRef = useRef(Date.now());

  const [phase, setPhase] = useState<Phase>("loading");
  const [side, setSide] = useState<Side>("w");
  const [version, setVersion] = useState(0); // re-render after the Chess instance changes
  const [selected, setSelected] = useState<Square | null>(null);
  const [target, setTarget] = useState<Square | null>(null);
  const [promotion, setPromotion] = useState<PieceSymbol>("q");
  const [lockedSan, setLockedSan] = useState<string | null>(null);
  const [showLocked, setShowLocked] = useState(false);
  const [read, setRead] = useState<{ fen: string; moves: ScoredMove[] } | null>(null);
  const [focusSquare, setFocusSquare] = useState<Square>("e2");
  const [announcement, setAnnouncement] = useState("");
  const [confirmNew, setConfirmNew] = useState(false);
  const [clockStart, setClockStart] = useState(() => Date.now());
  const [now, setNow] = useState(() => Date.now());

  const chess = chessRef.current;
  const bump = () => setVersion((v) => v + 1);
  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };
  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  const persist = useCallback((s: Side) => {
    saveMatch({ v: 1, side: s, moves: chessRef.current.history(), startedAt: startedAtRef.current });
  }, []);

  /* ---------------------------------------------------------------- */
  /* The ghost's turn                                                  */
  /* ---------------------------------------------------------------- */

  const ghostTurn = useCallback(
    async (playerSide: Side) => {
      const gen = genRef.current;
      const game = chessRef.current;
      const fen = game.fen();
      const startedAt = Date.now();
      setPhase("thinking");
      setClockStart(startedAt);

      let move: { from: Square; to: Square; promotion?: PieceSymbol } | null = null;
      try {
        move = (await ghostRef.current?.bestMove(fen)) ?? null;
      } catch {
        move = null;
      }
      if (gen !== genRef.current) return;
      if (!move) {
        // Engine unavailable: any legal move keeps the match going.
        const legal = game.moves({ verbose: true });
        if (legal.length === 0) return;
        move = legal[Math.floor(Math.random() * legal.length)];
      }

      const wait = Math.max(0, MIN_THINK_MS + Math.random() * 700 - (Date.now() - startedAt));
      later(() => {
        if (gen !== genRef.current || game.fen() !== fen) return;
        const played = game.move({ from: move!.from, to: move!.to, promotion: move!.promotion });
        persist(playerSide);
        setShowLocked(false);
        setLockedSan(null);
        setClockStart(Date.now());
        const result = outcomeOf(game);
        setAnnouncement(spokenMove(played, "The ghost") + (result.kind !== "playing" ? ` ${overLine(result, playerSide)}` : ""));
        setPhase(result.kind === "playing" ? "idle" : "over");
        bump();
      }, wait);
    },
    [persist],
  );

  /* ---------------------------------------------------------------- */
  /* Boot: restore the eternal match, or offer a side                 */
  /* ---------------------------------------------------------------- */

  useEffect(() => {
    ghostRef.current = createGhost();
    const gen = genRef.current;
    const saved = loadMatch();
    if (saved) {
      chessRef.current = replay(saved.moves);
      startedAtRef.current = saved.startedAt;
      setSide(saved.side);
      setFocusSquare(saved.side === "w" ? "e2" : "e7");
      const game = chessRef.current;
      if (outcomeOf(game).kind !== "playing") setPhase("over");
      else if (game.turn() !== saved.side) void ghostTurn(saved.side);
      else setPhase("idle");
      bump();
    } else {
      setPhase("choose");
    }
    return () => {
      genRef.current = gen + 1;
      clearTimers();
      ghostRef.current?.dispose();
      ghostRef.current = null;
    };
  }, [ghostTurn]);

  /* A finished match goes in the winner log (once; it is keyed by its start time). */
  useEffect(() => {
    if (phase === "over") void recordMatch(chessRef.current, side, startedAtRef.current);
  }, [phase, side]);

  /* ---------------------------------------------------------------- */
  /* Derived state                                                     */
  /* ---------------------------------------------------------------- */

  const playing = phase === "idle" || phase === "locked" || phase === "thinking" || phase === "over";
  const yourTurn = phase === "idle" && chess.turn() === side;
  const fen = chess.fen();
  const history = useMemo(() => chess.history(), [chess, version]); // eslint-disable-line react-hooks/exhaustive-deps
  const lastMove = useMemo(() => {
    const h = chess.history({ verbose: true });
    const m = h[h.length - 1];
    return m ? { from: m.from, to: m.to } : null;
  }, [chess, version]); // eslint-disable-line react-hooks/exhaustive-deps
  const outcome = outcomeOf(chess);

  const targets = useMemo(() => {
    const map = new Map<Square, Target>();
    if (!selected || !yourTurn) return map;
    for (const m of chess.moves({ square: selected, verbose: true })) {
      map.set(m.to, { capture: !!m.captured });
    }
    return map;
  }, [chess, selected, yourTurn, version]); // eslint-disable-line react-hooks/exhaustive-deps

  const pickedMove = useMemo(() => {
    if (!selected || !target) return null;
    const options = chess.moves({ square: selected, verbose: true }).filter((m) => m.to === target);
    if (options.length === 0) return null;
    return options.find((m) => (m.promotion ?? null) === (options[0].promotion ? promotion : null)) ?? options[0];
  }, [chess, selected, target, promotion, version]); // eslint-disable-line react-hooks/exhaustive-deps

  /* The ghost reads your options whenever it's your move. */
  useEffect(() => {
    if (!yourTurn || read?.fen === fen) return;
    let cancelled = false;
    ghostRef.current
      ?.read(fen)
      .then((moves) => {
        if (!cancelled) setRead({ fen, moves });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [yourTurn, fen, read?.fen]);

  /* Cosmetic clock: ticks once a second while a turn is in progress. */
  useEffect(() => {
    if (!(phase === "idle" || phase === "thinking" || phase === "locked")) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [phase]);

  /* "New match" confirmation falls back after a few seconds. */
  useEffect(() => {
    if (!confirmNew) return;
    const id = window.setTimeout(() => setConfirmNew(false), 4000);
    return () => clearTimeout(id);
  }, [confirmNew]);

  /* ---------------------------------------------------------------- */
  /* Actions                                                           */
  /* ---------------------------------------------------------------- */

  const clearPick = () => {
    setSelected(null);
    setTarget(null);
    setPromotion("q");
  };

  const onSquare = (sq: Square) => {
    if (phase === "over") {
      setAnnouncement("The match is over. Start a new match to play again.");
      return;
    }
    if (!yourTurn) {
      setAnnouncement("Wait for the ghost's move.");
      return;
    }
    const piece = chess.get(sq);
    if (target && sq === target) {
      lockMove(); // choosing the picked square again locks it in
      return;
    }
    if (selected && targets.has(sq)) {
      setTarget(sq);
      const m = chess.moves({ square: selected, verbose: true }).find((x) => x.to === sq);
      if (m) setAnnouncement(`${moveHeadline(m)}. Choose ${sq} again, or press Lock my vote, to play it.`);
      return;
    }
    if (piece && piece.color === side) {
      if (selected === sq) {
        clearPick();
        setAnnouncement("Selection cleared.");
        return;
      }
      const count = chess.moves({ square: sq, verbose: true }).length;
      setSelected(sq);
      setTarget(null);
      setPromotion("q");
      setAnnouncement(
        count === 0
          ? `${piece.type === "p" ? "That pawn" : "That piece"} on ${sq} has no legal moves.`
          : `Selected ${piece.color === "w" ? "white" : "black"} ${PIECE_NAME[piece.type]} on ${sq}. ${count} legal ${count === 1 ? "move" : "moves"}.`,
      );
      return;
    }
    if (selected) setAnnouncement(`${sq} is not a legal move for that piece.`);
    else setAnnouncement(piece ? "That's the ghost's piece. Pick one of yours." : `${sq} is empty. Pick one of your pieces.`);
  };

  const pickFromRead = (m: ScoredMove) => {
    if (!yourTurn) return;
    setSelected(m.from);
    setTarget(m.to);
    setPromotion(m.promotion ?? "q");
    setFocusSquare(m.to);
    setAnnouncement(`${m.san} picked. Press Lock my vote to play it.`);
  };

  const lockMove = () => {
    if (!pickedMove || !yourTurn) return;
    const played = chess.move({ from: pickedMove.from, to: pickedMove.to, promotion: pickedMove.promotion });
    persist(side);
    clearPick();
    setLockedSan(played.san);
    setShowLocked(true);
    const result = outcomeOf(chess);
    setAnnouncement(spokenMove(played, "You") + (result.kind !== "playing" ? ` ${overLine(result, side)}` : ""));
    bump();
    if (result.kind !== "playing") {
      setShowLocked(false);
      setPhase("over");
      return;
    }
    setPhase("locked");
    const gen = genRef.current;
    later(() => {
      if (gen === genRef.current) void ghostTurn(side);
    }, LOCK_MS);
  };

  const startMatch = () => {
    genRef.current++;
    clearTimers();
    chessRef.current = new Chess();
    startedAtRef.current = Date.now();
    setRead(null);
    clearPick();
    setFocusSquare(side === "w" ? "e2" : "e7");
    persist(side);
    setClockStart(Date.now());
    setAnnouncement(
      side === "w"
        ? "New match. You are Team Skypiea, white. Your move."
        : "New match. You are Team Thriller Bark, black. The ghost moves first.",
    );
    bump();
    if (side === "b") void ghostTurn(side);
    else setPhase("idle");
  };

  const newMatch = () => {
    const inProgress = chess.history().length > 0 && outcome.kind === "playing";
    if (inProgress && !confirmNew) {
      setConfirmNew(true);
      return;
    }
    setConfirmNew(false);
    genRef.current++;
    clearTimers();
    clearMatch();
    chessRef.current = new Chess();
    clearPick();
    setRead(null);
    setShowLocked(false);
    setLockedSan(null);
    setPhase("choose");
    bump();
  };

  const focusBoard = () => {
    boardRef.current?.querySelector<HTMLButtonElement>('[tabindex="0"]')?.focus();
  };

  /* ---------------------------------------------------------------- */
  /* Render                                                            */
  /* ---------------------------------------------------------------- */

  const team = TEAM[side].name;
  const clock =
    phase === "over"
      ? {
          label: copy.board.clockOver,
          value: outcome.kind === "checkmate" ? (outcome.winner === "w" ? "1–0" : "0–1") : "½–½",
        }
      : {
          label: phase === "thinking" ? copy.board.clockGhost : copy.board.clockYours,
          value: formatClock(Math.max(0, now - clockStart)),
        };
  const readState = yourTurn ? (read?.fen === fen ? "ready" : "loading") : "idle";
  const card =
    phase === "over" && outcome.kind !== "playing" ? (
      <OverCard outcome={outcome} side={side} onNewMatch={newMatch} />
    ) : (phase === "locked" || phase === "thinking") && showLocked && lockedSan ? (
      <LockedCard
        team={team}
        san={lockedSan}
        onBack={() => {
          setShowLocked(false);
          focusBoard();
        }}
      />
    ) : yourTurn && pickedMove ? (
      <PickCard
        team={team}
        side={side}
        headline={moveHeadline(pickedMove)}
        promotion={pickedMove.promotion ? promotion : null}
        onPromotion={setPromotion}
        onLock={lockMove}
        onCancel={() => {
          clearPick();
          setAnnouncement("Move cancelled.");
          focusBoard();
        }}
      />
    ) : null;

  return (
    <div className="relative isolate flex min-h-[100svh] flex-col bg-gradient-to-b from-[#b7ddf0] to-[#eaf4f8] dark:from-[#05040e] dark:to-[#1e1a4a]">
      <Backdrop />
      <GameBar />
      <p aria-live="polite" role="status" className="sr-only">
        {announcement}
      </p>

      {phase === "loading" && <div className="flex-1" />}

      {phase === "choose" && (
        <div className="flex flex-1 items-center justify-center px-3 py-8 md:px-6 md:py-12">
          <ChooseSide side={side} onSide={setSide} onStart={startMatch} />
        </div>
      )}

      {playing && (
        <div className="flex-1 px-3 pb-8 pt-4 md:px-6 md:pb-7 md:pt-6">
          <section
            aria-labelledby="em-board-title"
            className="em-card-in mx-auto w-full max-w-[1200px] border-2 border-ink/80 bg-surface/[0.94] px-3 pb-6 pt-6 sm:px-6 md:px-10 md:pb-10 md:pt-[34px]"
          >
            <p className="font-mono text-[11px] text-gold md:text-[12px]">{copy.board.eyebrow}</p>
            <h1 id="em-board-title" className="mt-1 font-serif text-[38px] italic leading-[1.3] text-ink md:text-[52px]">
              {copy.title}
            </h1>

            <div className="mt-4 grid items-start gap-8 md:mt-[14px] lg:grid-cols-[minmax(0,1fr)_minmax(300px,400px)] lg:gap-[32px] xl:grid-cols-[minmax(0,602px)_minmax(0,480px)] xl:justify-between xl:gap-[38px]">
              <div className="mx-auto w-full max-w-[602px]">
                <Board
                  ref={boardRef}
                  chess={chess}
                  side={side}
                  selected={yourTurn ? selected : null}
                  target={yourTurn ? target : null}
                  targets={targets}
                  lastMove={lastMove}
                  moveKey={history.length}
                  focusSquare={focusSquare}
                  onFocusSquare={setFocusSquare}
                  onSquare={onSquare}
                  onEscape={() => {
                    if (selected) {
                      clearPick();
                      setAnnouncement("Selection cleared.");
                    }
                  }}
                  label={`Chess board. You play ${side === "w" ? "white, Team Skypiea" : "black, Team Thriller Bark"}. Use arrow keys to move between squares and Enter to choose.`}
                />
              </div>

              <div className={`mx-auto flex w-full max-w-[602px] flex-col lg:max-w-none ${card ? "gap-5" : "gap-[30px]"}`}>
                {card && <div className="order-first lg:order-last">{card}</div>}
                <Teams side={side} turn={chess.turn()} ghostThinking={phase === "thinking"} over={phase === "over"} />
                <Clock label={clock.label} value={clock.value} compact={!!card} />
                <GhostRead
                  state={readState}
                  moves={read?.fen === fen ? read.moves : []}
                  pickedSan={pickedMove?.san ?? null}
                  disabled={!yourTurn}
                  compact={!!card}
                  onPick={pickFromRead}
                />
                {(!card || phase === "over") && (
                  <>
                    <MoveLog history={history} />
                    <div className="flex flex-wrap gap-[12px]">
                      {yourTurn && (
                        <button type="button" onClick={focusBoard} className={buttonClass("primary", "!px-[30px]")}>
                          {copy.board.makeMove}
                        </button>
                      )}
                      {phase !== "over" && (
                        <button type="button" onClick={newMatch} className={buttonClass("ghost", "!px-[30px]")}>
                          {confirmNew ? copy.board.confirmNew : copy.board.newMatch}
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

function overLine(result: ReturnType<typeof outcomeOf>, side: Side) {
  if (result.kind === "checkmate") return result.winner === side ? "You win!" : "The ghost wins.";
  if (result.kind === "stalemate") return "Stalemate, a draw.";
  if (result.kind === "draw") return `A draw by ${result.reason}.`;
  return "";
}
