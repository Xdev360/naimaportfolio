"use client";

/* eslint-disable @next/next/no-img-element */
import { useCallback, useEffect, useRef, useState } from "react";
import { useTheme } from "@/components/site/ThemeProvider";
import { Button, ButtonLink } from "@/components/ui";
import Backdrop from "./Backdrop";
import CrewBoard from "./CrewBoard";
import GameBar from "./GameBar";
import { colourClashCopy as copy, type Island } from "./content";
import {
  COLOURS,
  INK_HEX,
  PROMPT_INKS,
  addRun,
  answer,
  cleanName,
  initialState,
  parseRuns,
  renameRun,
  runFromState,
  startGame,
  tick,
  timeLeftMs,
  type GameState,
  type Run,
} from "./engine";
import "./colour-clash.css";

const RUNS_KEY = "colour-clash:runs";
const BEST_KEY = "colour-clash:best";
const NAME_KEY = "colour-clash:name";
/** How long the wrong/timeout reveal stays on the play card before the game-over card. */
const REVEAL_MS = 1100;

type Best = { score: number; streak: number };

function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function writeStorage(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {}
}

const colourName = (id: keyof typeof COLOURS) => COLOURS[id].word.toLowerCase();

export default function ColourClash() {
  const { theme, switchTheme, setThemeNow, transition } = useTheme();
  const island: Island = theme;
  const promptInks = PROMPT_INKS[island];

  const [game, setGame] = useState<GameState>(initialState);
  const [now, setNow] = useState(0);
  const [showOver, setShowOver] = useState(false);
  const [runs, setRuns] = useState<Run[]>([]);
  const [best, setBest] = useState<Best>({ score: 0, streak: 0 });
  const [name, setName] = useState("");
  const [latest, setLatest] = useState<Run | null>(null);
  const [newBest, setNewBest] = useState(false);
  const [boardOpen, setBoardOpen] = useState(false);
  const [announce, setAnnounce] = useState("");
  const [copied, setCopied] = useState<"idle" | "done" | "fail">("idle");

  const gameRef = useRef(game);
  const showOverRef = useRef(showOver);
  const recordedRun = useRef(0);
  const tileRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const againRef = useRef<HTMLButtonElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gameRef.current = game;
    showOverRef.current = showOver;
  });

  /* ---------- this-device storage ---------- */
  useEffect(() => {
    setRuns(parseRuns(readStorage(RUNS_KEY)));
    setName(readStorage(NAME_KEY) ?? "");
    try {
      const b = JSON.parse(readStorage(BEST_KEY) ?? "null");
      if (b && typeof b.score === "number" && typeof b.streak === "number") setBest({ score: b.score, streak: b.streak });
    } catch {}
  }, []);

  /* ---------- actions ---------- */
  const start = useCallback(() => {
    const t = performance.now();
    setShowOver(false);
    setCopied("idle");
    setNewBest(false);
    setNow(t);
    setGame(startGame(t, Math.random, { promptInks }));
  }, [promptInks]);

  const pick = useCallback(
    (index: number) => {
      const t = performance.now();
      setNow(t);
      setGame((g) => answer(g, index, t, Math.random, { promptInks }));
    },
    [promptInks],
  );

  /* ---------- round clock ---------- */
  useEffect(() => {
    if (game.phase !== "playing") return;
    let frame = 0;
    const loop = () => {
      const t = performance.now();
      setNow(t);
      setGame((g) => tick(g, t));
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [game.phase]);

  /* ---------- announcements + focus on each new round ---------- */
  const roundNumber = game.round?.number ?? 0;
  useEffect(() => {
    const g = gameRef.current;
    if (g.phase !== "playing" || !g.round) return;
    const ask = `Round ${g.round.number}. Find background: ${colourName(g.round.target)}.`;
    setAnnounce(g.round.number === 1 ? ask : `Correct, plus ${g.lastPoints}. ${ask}`);
    if (g.round.number === 1) tileRefs.current[0]?.focus();
  }, [roundNumber, game.runId]);

  /* ---------- game over: record the run, reveal, then show the card ---------- */
  useEffect(() => {
    if (game.phase !== "over" || !game.end || !game.round) return;
    const { end, round } = game;

    if (recordedRun.current !== game.runId) {
      recordedRun.current = game.runId;
      const run = runFromState(game, name, Date.now());
      if (run) {
        const nextRuns = addRun(runs, run);
        setRuns(nextRuns);
        writeStorage(RUNS_KEY, JSON.stringify(nextRuns));
        setLatest(run);
        const isBest = run.score > best.score;
        const nextBest = { score: Math.max(best.score, run.score), streak: Math.max(best.streak, run.streak) };
        setNewBest(isBest && run.score > 0);
        setBest(nextBest);
        writeStorage(BEST_KEY, JSON.stringify(nextBest));
      }
      const target = colourName(round.target);
      const where = `The ${target} tile was number ${end.correct + 1}.`;
      setAnnounce(
        end.reason === "wrong" && end.picked !== null
          ? `Wrong tile: that background was ${colourName(round.tiles[end.picked].bg)}. ${where} Game over, final score ${game.score}.`
          : `Out of time. ${where} Game over, final score ${game.score}.`,
      );
    }

    const timer = window.setTimeout(() => setShowOver(true), REVEAL_MS);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game.phase, game.runId]);

  useEffect(() => {
    if (showOver) againRef.current?.focus();
  }, [showOver]);

  /* ---------- keyboard: 1–4, arrows (+ Enter natively), Space to start ---------- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      const el = e.target instanceof Element ? e.target : null;
      if (el?.closest("input, textarea, select, [contenteditable='true'], dialog")) return;
      const g = gameRef.current;

      if (g.phase === "playing") {
        if (/^[1-4]$/.test(e.key)) {
          e.preventDefault();
          pick(Number(e.key) - 1);
          return;
        }
        const arrows: Record<string, (i: number) => number> = {
          ArrowLeft: (i) => (i % 2 === 1 ? i - 1 : i),
          ArrowRight: (i) => (i % 2 === 0 ? i + 1 : i),
          ArrowUp: (i) => (i >= 2 ? i - 2 : i),
          ArrowDown: (i) => (i < 2 ? i + 2 : i),
        };
        if (arrows[e.key]) {
          e.preventDefault();
          const current = tileRefs.current.findIndex((b) => b === document.activeElement);
          tileRefs.current[current === -1 ? 0 : arrows[e.key](current)]?.focus();
          return;
        }
        if (e.key === " " && !el?.closest("button, a")) e.preventDefault();
        return;
      }

      if (e.key === " ") {
        if (el?.closest("button, a")) return; // let the focused control handle Space itself
        if (g.phase === "over" && !showOverRef.current) return;
        e.preventDefault();
        start();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pick, start]);

  /* ---------- misc handlers ---------- */
  const revealing = game.phase === "over" && !showOver;
  const onToggleTheme = () => {
    // Mid-round, skip the cinematic so the overlay never costs a run.
    if (game.phase === "playing" || revealing) setThemeNow(island === "light" ? "dark" : "light");
    else switchTheme();
  };

  const onNameChange = (value: string) => {
    setName(value);
    writeStorage(NAME_KEY, value);
    if (latest) {
      const nextRuns = renameRun(runs, latest.id, value);
      setRuns(nextRuns);
      writeStorage(RUNS_KEY, JSON.stringify(nextRuns));
      setLatest({ ...latest, name: cleanName(value) });
    }
  };

  const toggleBoard = () => {
    setBoardOpen((open) => {
      if (!open) requestAnimationFrame(() => boardRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }));
      return !open;
    });
  };

  const shareScore = async () => {
    try {
      await navigator.clipboard.writeText(
        `${copy.over.shareLine(game.score)} ${window.location.origin}/playdeck/colour-clash`,
      );
      setCopied("done");
    } catch {
      setCopied("fail");
    }
  };

  const board = (
    <div ref={boardRef} className="w-full max-w-[760px] xl:w-[300px] xl:max-w-none xl:shrink-0">
      <CrewBoard id="cc-crew" runs={runs} latest={latest} name={name} onNameChange={onNameChange} />
    </div>
  );

  return (
    <div className="relative isolate flex min-h-dvh flex-col overflow-x-clip bg-gradient-to-b from-[#b7ddf0] to-[#eaf4f8] dark:from-[#05040e] dark:to-[#1e1a4a]">
      <Backdrop />
      <GameBar isDark={island === "dark"} onToggleTheme={onToggleTheme} toggleDisabled={!!transition} />

      <p className="sr-only" role="status" aria-live="polite">
        {announce}
      </p>

      <div className="relative flex flex-1 items-center justify-center px-4 py-8 md:px-10 md:py-12">
        <div className="flex w-full flex-col items-center gap-6 xl:w-auto xl:flex-row xl:items-start xl:gap-9">
          {game.phase === "ready" && (
            <>
              <StartCard island={island} best={best} boardOpen={boardOpen} onStart={start} onToggleBoard={toggleBoard} />
              {boardOpen && board}
            </>
          )}

          {(game.phase === "playing" || revealing) && game.round && (
            <>
              <PlayCard game={game} now={now} tileRefs={tileRefs} onPick={pick} />
              {board}
            </>
          )}

          {game.phase === "over" && showOver && game.end && (
            <>
              <OverCard
                island={island}
                game={game}
                best={best}
                newBest={newBest}
                copied={copied}
                againRef={againRef}
                onAgain={start}
                onShare={shareScore}
              />
              {board}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Start · Figma 155:1408 / 155:1654                                   */
/* ------------------------------------------------------------------ */

function StartCard({
  island,
  best,
  boardOpen,
  onStart,
  onToggleBoard,
}: {
  island: Island;
  best: Best;
  boardOpen: boolean;
  onStart: () => void;
  onToggleBoard: () => void;
}) {
  return (
    <section
      aria-labelledby="cc-start-title"
      className="flex w-full max-w-[720px] flex-col items-center gap-[18px] border-2 border-ink/80 bg-surface/[0.94] px-5 py-9 text-center md:px-14 md:py-[52px] xl:w-[720px] xl:shrink-0"
    >
      <p className="font-mono text-[12px] tracking-[2px] text-gold">{copy.start.eyebrow}</p>
      <h2
        id="cc-start-title"
        className="font-serif text-[54px] italic leading-none tracking-[-2px] text-ink sm:text-[72px] md:text-[96px]"
      >
        {copy.title}
      </h2>
      <p className="max-w-[600px] font-serif text-[18px] leading-[26px] text-muted md:text-[22px] md:leading-[31px]">
        {copy.start.intro[island]}
      </p>

      <ol className="grid w-full max-w-[568px] grid-cols-1 gap-[10px] pt-[6px] sm:grid-cols-3 sm:gap-[14px]">
        {copy.start.rules.map((rule, i) => (
          <li
            key={rule}
            className="flex items-center gap-4 border border-ink/25 bg-deep px-4 py-3 text-left sm:flex-col sm:gap-[6px] sm:py-[14px] sm:text-center"
          >
            <span className="w-6 shrink-0 text-center font-serif text-[30px] italic leading-none text-gold sm:w-auto sm:text-[34px]">
              {i + 1}
            </span>
            <span className="font-mono text-[12px] text-muted">{rule}</span>
          </li>
        ))}
      </ol>

      <div className="flex flex-wrap justify-center gap-[14px] pt-[10px]">
        <Button onClick={onStart} className="px-[30px]">
          {copy.start.cta}
        </Button>
        <Button
          variant="ghost"
          onClick={onToggleBoard}
          aria-expanded={boardOpen}
          aria-controls="cc-crew"
          className="px-[30px]"
        >
          {copy.start.board}
        </Button>
      </div>
      <p className="font-mono text-[12px] text-muted">
        Best streak on this device: {best.streak}
        <span className="hidden lg:inline"> · Space to start</span>
      </p>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Play · Figma 155:1462 / 155:1763                                    */
/* ------------------------------------------------------------------ */

function PlayCard({
  game,
  now,
  tileRefs,
  onPick,
}: {
  game: GameState;
  now: number;
  tileRefs: React.MutableRefObject<(HTMLButtonElement | null)[]>;
  onPick: (index: number) => void;
}) {
  const round = game.round!;
  const end = game.end;
  const left = timeLeftMs(game, now);
  const gridRef = useRef<HTMLDivElement>(null);

  // Subtle pop when a correct answer brings in the next round (skipped for reduced motion).
  useEffect(() => {
    const grid = gridRef.current;
    if (round.number < 2 || !grid || typeof grid.animate !== "function") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    grid.animate(
      [
        { transform: "scale(0.97)", opacity: 0.6 },
        { transform: "none", opacity: 1 },
      ],
      { duration: 220, easing: "ease-out" },
    );
  }, [round.number]);
  const fraction = left / round.limitMs;

  return (
    <section
      aria-labelledby="cc-round-title"
      className={`flex w-full max-w-[760px] flex-col items-center gap-4 border-2 border-ink/80 bg-surface/[0.94] px-4 py-6 sm:px-6 md:gap-5 md:px-10 md:py-9 xl:w-[760px] xl:shrink-0 ${end ? "cc-shake" : ""}`}
    >
      <h2 id="cc-round-title" className="sr-only">
        Round {round.number}
      </h2>

      <div className="flex w-full flex-wrap justify-between gap-x-4 gap-y-1 font-mono text-[12px] sm:text-[13px] md:text-[15px]">
        <p className="text-muted">
          SCORE:{" "}
          <span key={game.score} className={game.score > 0 && !end ? "cc-score-pop" : ""}>
            {game.score}
          </span>
        </p>
        <p className="text-[#c2453a] dark:text-[#ff7a66]">
          ROUND {round.number} · {(left / 1000).toFixed(1)}s
        </p>
        <p className="text-gold">STREAK: {game.streak}</p>
      </div>

      <div aria-hidden className="relative h-[10px] w-full overflow-hidden rounded-[5px] bg-[#d3e7f1] dark:bg-[#211f45]">
        <div className="absolute inset-y-0 left-0 rounded-[5px] bg-gold" style={{ width: `${fraction * 100}%` }} />
      </div>

      <p className="flex flex-wrap items-baseline justify-center gap-x-[14px] text-center leading-tight">
        <span className="font-serif text-[30px] italic text-muted md:text-[44px]">{copy.play.prompt}</span>
        <span
          className="font-mono text-[38px] tracking-[3px] md:text-[52px]"
          style={{ color: INK_HEX[round.promptInk] }}
        >
          {COLOURS[round.target].word}
        </span>
      </p>

      {/* Not keyed per round: tiles stay mounted so keyboard focus survives between rounds. */}
      <div ref={gridRef} className="grid w-full grid-cols-2 gap-3 md:gap-4">
        {round.tiles.map((tile, i) => {
          const isCorrect = end && i === end.correct;
          const isPicked = end && i === end.picked;
          return (
            <button
              key={i}
              ref={(el) => {
                tileRefs.current[i] = el;
              }}
              type="button"
              disabled={!!end}
              onClick={() => onPick(i)}
              aria-label={`Tile ${i + 1}: background ${colourName(tile.bg)}`}
              style={{ backgroundColor: COLOURS[tile.bg].hex, color: INK_HEX[tile.ink] }}
              className={`relative flex h-[88px] min-w-0 items-center justify-center rounded-[6px] border-4 transition-[transform,opacity] duration-150 focus-visible:border-black focus-visible:outline-none enabled:hover:-translate-y-0.5 enabled:active:translate-y-0 disabled:cursor-default dark:focus-visible:border-white sm:h-[110px] md:h-[150px] ${
                isCorrect ? "border-black dark:border-white" : "border-transparent"
              } ${isPicked ? "cc-flash" : ""} ${end && !isCorrect && !isPicked ? "opacity-40" : ""}`}
            >
              <span aria-hidden className="font-mono text-[clamp(19px,6vw,44px)] leading-none tracking-[3px]">
                {COLOURS[tile.word].word}
              </span>
              <span
                aria-hidden
                className="absolute left-2 top-1.5 font-mono text-[11px] leading-none text-black/45 md:left-3 md:top-2.5"
              >
                {i + 1}
              </span>
              {(isCorrect || isPicked) && (
                <span
                  aria-hidden
                  className="absolute right-2 top-1.5 grid size-6 place-items-center rounded-full bg-black/75 font-mono text-[13px] leading-none text-white md:right-3 md:top-2.5 md:size-7"
                >
                  {isCorrect ? "✓" : "✕"}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <p className="text-center font-mono text-[12px] text-muted">
        {copy.play.hint}
        <span className="hidden lg:inline"> · {copy.play.keys}</span>
      </p>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Game over · Figma 155:1535 / 155:1891                               */
/* ------------------------------------------------------------------ */

function OverCard({
  island,
  game,
  best,
  newBest,
  copied,
  againRef,
  onAgain,
  onShare,
}: {
  island: Island;
  game: GameState;
  best: Best;
  newBest: boolean;
  copied: "idle" | "done" | "fail";
  againRef: React.RefObject<HTMLButtonElement | null>;
  onAgain: () => void;
  onShare: () => void;
}) {
  const end = game.end!;
  const cause = end.reason === "wrong" ? `Wrong tile on round ${end.round}` : `Out of time on round ${end.round}`;

  return (
    <section
      aria-labelledby="cc-over-title"
      className="flex w-full max-w-[620px] flex-col items-center gap-4 border-2 border-[#c2453a]/90 bg-surface/[0.94] px-5 py-10 text-center dark:border-[#ff7a66]/90 md:p-14 xl:w-[620px] xl:shrink-0"
    >
      <span className="relative block h-[78px] w-[60px]" aria-hidden>
        <img src="/figma/colour-clash/ghost-over-light.svg" alt="" className="absolute inset-0 block size-full dark:hidden" />
        <img src="/figma/colour-clash/ghost-over-dark.svg" alt="" className="absolute inset-0 hidden size-full dark:block" />
      </span>
      <p className="font-mono text-[14px] tracking-[3px] text-[#c2453a] dark:text-[#ff7a66] md:text-[15px]">
        {copy.over.kicker[island]}
      </p>
      <h2
        id="cc-over-title"
        className="font-serif text-[46px] italic leading-[1.05] tracking-[-1px] text-ink sm:text-[56px] md:text-[68px]"
      >
        Final score: {game.score}
      </h2>
      <p className="font-mono text-[14px] text-muted">
        Longest streak: {game.streak} · {cause}
      </p>
      <p className="font-mono text-[12px] text-gold">
        {newBest ? "New best on this device!" : `Best on this device: ${best.score}`}
      </p>

      <div className="flex flex-wrap justify-center gap-[14px] pt-[14px]">
        <Button ref={againRef} onClick={onAgain} className="px-[30px]">
          {copy.over.again}
        </Button>
        <ButtonLink variant="ghost" href={copy.over.home.href} className="px-[30px]">
          {copy.over.home.label}
        </ButtonLink>
      </div>

      <p className="flex flex-wrap items-center justify-center gap-x-3 font-mono text-[13px]">
        <button
          type="button"
          onClick={onShare}
          className="text-link underline decoration-link/40 underline-offset-4 transition-colors hover:decoration-link"
        >
          {copy.over.share}
        </button>
        <span role="status" className="text-muted">
          {copied === "done" ? "Copied to clipboard." : copied === "fail" ? "Couldn't reach the clipboard." : ""}
        </span>
      </p>
    </section>
  );
}
