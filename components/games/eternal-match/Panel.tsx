"use client";
/* eslint-disable @next/next/no-img-element */
import type { PieceSymbol } from "chess.js";
import { ButtonLink, buttonClass } from "@/components/ui";
import { pieceSrc } from "./Board";
import { TEAM, eternalMatchCopy as copy } from "./content";
import { formatScore, winChance, type ScoredMove } from "./engine/ai";
import { PIECE_NAME, movePairs, type Outcome, type Side } from "./engine/game";

const faint = "text-[#7c98ab] dark:text-[#8c87b3]";
const smallBtn = "!px-[26px] !py-[13px] !text-[15px]";

/* ------------------------------------------------------------------ */
/* Teams · Figma 311:27286                                             */
/* ------------------------------------------------------------------ */

export function Teams({ side, turn, ghostThinking, over }: { side: Side; turn: Side; ghostThinking: boolean; over: boolean }) {
  return (
    <div className="grid w-full grid-cols-2 gap-[10px] md:gap-[12px]">
      {(["w", "b"] as Side[]).map((s) => {
        const active = !over && turn === s;
        const who = s === side ? copy.board.you : copy.board.ghost;
        const state = over ? "" : active ? (s !== side && ghostThinking ? copy.board.thinking : copy.board.toMove) : copy.board.waiting;
        return (
          <div
            key={s}
            className={`flex min-w-0 flex-col gap-[4px] rounded-[2px] px-[14px] py-[12px] transition-colors duration-300 md:px-[18px] md:py-[13px] ${
              active ? "bg-btn-bg text-btn-fg" : "border border-ink/25 bg-deep"
            }`}
          >
            <p className={`font-mono text-[10px] tracking-[0.44px] md:text-[11px] ${active ? "" : faint}`}>
              {TEAM[s].colour} · {who}
              {state && ` · ${state}`}
            </p>
            <p className={`font-serif text-[18px] italic leading-tight min-[400px]:text-[20px] sm:text-[22px] md:text-[24px] ${active ? "" : "text-ink"}`}>
              {TEAM[s].name}
            </p>
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Clock · Figma "Lock timer" 311:27293 (cosmetic: it only counts up)  */
/* ------------------------------------------------------------------ */

export function Clock({ label, value, compact }: { label: string; value: string; compact: boolean }) {
  return (
    <div className="flex flex-col gap-[2px]">
      <p className={`font-mono text-[12px] tracking-[0.72px] ${faint}`}>{label}</p>
      <p
        className={`font-serif leading-none tabular-nums text-ink transition-[font-size] duration-300 ${
          compact ? "text-[40px] md:text-[44px]" : "text-[44px] md:text-[68px]"
        } pt-1`}
      >
        {value}
      </p>
    </div>
  );
}

export function formatClock(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const hh = String(Math.floor(s / 3600)).padStart(2, "0");
  const mm = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return `${hh}:${mm}:${ss}`;
}

/* ------------------------------------------------------------------ */
/* The ghost's read · replaces "Leading moves · live votes" 311:27296  */
/* ------------------------------------------------------------------ */

export function GhostRead({
  state,
  moves,
  pickedSan,
  disabled,
  compact,
  onPick,
}: {
  state: "idle" | "loading" | "ready";
  moves: ScoredMove[];
  pickedSan: string | null;
  disabled: boolean;
  compact: boolean;
  onPick: (m: ScoredMove) => void;
}) {
  return (
    <div className="flex w-full flex-col gap-[14px]">
      <div className="flex flex-col gap-1">
        <p className={`font-mono text-[12px] tracking-[0.72px] ${faint}`}>{copy.board.readLabel}</p>
        {state === "ready" && moves.length > 0 && (
          <p className={`font-mono text-[11px] ${faint} ${compact ? "sr-only" : ""}`}>{copy.board.readHint}</p>
        )}
      </div>
      {state !== "ready" || moves.length === 0 ? (
        <p className="font-mono text-[13px] text-muted" aria-live="off">
          {state === "loading" ? (
            <>
              {copy.board.readWaiting}{" "}
              <span aria-hidden className="em-think inline-flex gap-[2px]">
                <span>•</span>
                <span>•</span>
                <span>•</span>
              </span>
            </>
          ) : (
            copy.board.readIdle
          )}
        </p>
      ) : (
        <ul className="flex flex-col gap-[14px]">
          {moves.map((m, i) => {
            const chance = winChance(m.score);
            const pct = Math.round(chance * 100);
            const pressed = pickedSan === m.san;
            return (
              <li key={m.san}>
                <button
                  type="button"
                  disabled={disabled}
                  aria-pressed={pressed}
                  aria-label={`${m.san}: the ghost scores it ${formatScore(m.score)}, about ${pct}% chances for you. Pick this move.`}
                  onClick={() => onPick(m)}
                  className="group flex w-full flex-col gap-[6px] text-left disabled:cursor-default"
                >
                  <span className="flex w-full items-center justify-between">
                    <span
                      className={`font-serif text-[22px] leading-tight text-ink decoration-gold decoration-2 underline-offset-4 md:text-[24px] ${
                        pressed ? "underline" : "group-enabled:group-hover:underline"
                      }`}
                    >
                      {m.san}
                    </span>
                    <span className="font-mono text-[15px] text-muted">{formatScore(m.score)}</span>
                  </span>
                  <span className="relative h-[6px] w-full overflow-hidden rounded-[3px] bg-ink/[0.12]">
                    <span
                      className={`absolute inset-y-0 left-0 rounded-[3px] transition-[width] duration-500 ${
                        i === 0 ? "bg-gold" : "bg-ink/55"
                      }`}
                      style={{ width: `${Math.max(3, pct)}%` }}
                    />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Move log · Figma 311:27316                                          */
/* ------------------------------------------------------------------ */

export function MoveLog({ history }: { history: string[] }) {
  const pairs = movePairs(history);
  return (
    <div className="w-full">
      <h2 className="sr-only">{copy.board.logLabel}</h2>
      {pairs.length === 0 ? (
        <p className="font-mono text-[13px] text-muted">{copy.board.logEmpty}</p>
      ) : (
        <ol className="flex max-h-[96px] flex-wrap gap-x-[18px] gap-y-1 overflow-y-auto font-mono text-[13px] text-muted">
          {pairs.map((p) => (
            <li key={p.n} className="whitespace-nowrap">
              {p.n}. {p.white} {p.black ?? ""}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Cards · "Your pick" 313:32479, "Vote locked" 313:36285              */
/* ------------------------------------------------------------------ */

const cardClass =
  "em-card-in flex w-full flex-col items-start gap-[10px] rounded-[2px] border-[1.5px] border-gold bg-deep px-[18px] py-[18px] md:px-[22px] md:py-[20px]";

const PROMOTIONS: PieceSymbol[] = ["q", "r", "b", "n"];

export function PickCard({
  team,
  headline,
  side,
  promotion,
  onPromotion,
  onLock,
  onCancel,
}: {
  team: string;
  headline: string;
  side: Side;
  promotion: PieceSymbol | null;
  onPromotion: (p: PieceSymbol) => void;
  onLock: () => void;
  onCancel: () => void;
}) {
  return (
    <section aria-label="Your move" className={cardClass}>
      <p className="font-mono text-[12px] tracking-[0.72px] text-gold">{copy.pick.eyebrow(team)}</p>
      <p className="font-serif text-[30px] italic leading-tight text-ink md:text-[38px]">{headline}</p>
      {promotion && (
        <fieldset className="flex flex-wrap items-center gap-2">
          <legend className={`mb-1 font-mono text-[12px] ${faint}`}>{copy.pick.promoteLabel}</legend>
          {PROMOTIONS.map((p) => (
            <label
              key={p}
              className={`relative flex cursor-pointer items-center gap-1 rounded-[2px] border px-2 py-1 font-mono text-[12px] text-ink has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-gold ${
                promotion === p ? "border-gold bg-gold/20" : "border-ink/25"
              }`}
            >
              <input
                type="radio"
                name="em-promotion"
                value={p}
                checked={promotion === p}
                onChange={() => onPromotion(p)}
                className="sr-only"
              />
              <img src={pieceSrc(side, p)} alt="" className="size-[28px]" />
              {PIECE_NAME[p]}
            </label>
          ))}
        </fieldset>
      )}
      <p className={`font-mono text-[12px] ${faint}`}>{copy.pick.help}</p>
      <div className="flex flex-wrap gap-[12px]">
        <button type="button" onClick={onLock} className={buttonClass("primary", smallBtn)}>
          {copy.pick.lock}
        </button>
        <button type="button" onClick={onCancel} className={buttonClass("ghost", smallBtn)}>
          {copy.pick.cancel}
        </button>
      </div>
    </section>
  );
}

function CheckBadge() {
  return (
    <span aria-hidden className="relative flex size-[26px] shrink-0 items-center justify-center rounded-full bg-gold">
      <img src="/figma/eternal-match/check-light.svg" alt="" className="h-[11.4px] w-[13.4px] dark:hidden" />
      <img src="/figma/eternal-match/check-dark.svg" alt="" className="hidden h-[11.4px] w-[13.4px] dark:block" />
    </span>
  );
}

export function LockedCard({ team, san, onBack }: { team: string; san: string; onBack: () => void }) {
  return (
    <section aria-label="Move locked" className={cardClass}>
      <div className="flex items-center gap-[10px]">
        <CheckBadge />
        <p className="font-mono text-[12px] tracking-[0.72px] text-gold">{copy.locked.eyebrow(team)}</p>
      </div>
      <p className="font-serif text-[30px] italic leading-tight text-ink md:text-[38px]">{copy.locked.title(san)}</p>
      <p className={`font-mono text-[12px] ${faint}`}>
        {copy.locked.thinking}{" "}
        <span aria-hidden className="em-think inline-flex gap-[2px]">
          <span>•</span>
          <span>•</span>
          <span>•</span>
        </span>
      </p>
      <div className="flex flex-wrap gap-[12px]">
        <button type="button" onClick={onBack} className={buttonClass("primary", smallBtn)}>
          {copy.locked.back}
        </button>
        <ButtonLink href="/playdeck" variant="ghost" className={smallBtn}>
          {copy.playdeck}
        </ButtonLink>
      </div>
    </section>
  );
}

export function OverCard({ outcome, side, onNewMatch }: { outcome: Exclude<Outcome, { kind: "playing" }>; side: Side; onNewMatch: () => void }) {
  const won = outcome.kind === "checkmate" && outcome.winner === side;
  const lost = outcome.kind === "checkmate" && outcome.winner !== side;
  const eyebrow = won ? copy.over.eyebrowWin : lost ? copy.over.eyebrowLoss : copy.over.eyebrowDraw;
  const title =
    outcome.kind === "checkmate"
      ? won
        ? copy.over.win
        : copy.over.loss
      : outcome.kind === "stalemate"
        ? copy.over.stalemate
        : copy.over.draw(outcome.reason);
  return (
    <section aria-label="Match over" className={cardClass}>
      <div className="flex items-center gap-[10px]">
        {won && <CheckBadge />}
        <p className="font-mono text-[12px] tracking-[0.72px] text-gold">{eyebrow}</p>
      </div>
      <p className="font-serif text-[30px] italic leading-tight text-ink md:text-[38px]">{title}</p>
      <p className={`font-mono text-[12px] ${faint}`}>{copy.over.body}</p>
      <div className="flex flex-wrap gap-[12px]">
        <button type="button" onClick={onNewMatch} className={buttonClass("primary", smallBtn)}>
          {copy.over.again}
        </button>
        <ButtonLink href="/playdeck" variant="ghost" className={smallBtn}>
          {copy.playdeck}
        </ButtonLink>
        <ButtonLink href="/#champion" variant="ghost" className={smallBtn}>
          See the winner log
        </ButtonLink>
      </div>
    </section>
  );
}
