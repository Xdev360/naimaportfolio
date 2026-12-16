"use client";
/* eslint-disable @next/next/no-img-element */
import Image from "next/image";
import { forwardRef, useCallback, type KeyboardEvent } from "react";
import type { Chess, PieceSymbol, Square } from "chess.js";
import { PIECE_NAME, displaySquares, squareName, type Side } from "./engine/game";

/** Nautical piece artwork exported from the board instances in 311:27186 (W-/B- Pawn … King). */
export function pieceSrc(color: Side, type: PieceSymbol) {
  return `/figma/eternal-match/piece-${color}-${PIECE_NAME[type]}.svg`;
}

export type Target = { capture: boolean };

type BoardProps = {
  chess: Chess;
  /** Board orientation and the player's colour. */
  side: Side;
  selected: Square | null;
  target: Square | null;
  targets: Map<Square, Target>;
  lastMove: { from: Square; to: Square } | null;
  /** Key that changes on every move, to replay the arrival animation. */
  moveKey: number;
  focusSquare: Square;
  onFocusSquare: (sq: Square) => void;
  onSquare: (sq: Square) => void;
  onEscape: () => void;
  label: string;
};

/**
 * Figma "Board" 311:27186: wood texture (602px, radius 19.35), 8.6px #4d2b12 rim over the outer
 * squares, soft drop shadow. Thriller Bark dims the wood with a night tint (sampled from 311:27375).
 * Squares are real buttons with a roving tabindex; arrow keys move across them.
 */
const Board = forwardRef<HTMLDivElement, BoardProps>(function Board(
  { chess, side, selected, target, targets, lastMove, moveKey, focusSquare, onFocusSquare, onSquare, onEscape, label },
  ref,
) {
  const squares = displaySquares(side);
  const checkSquare = chess.inCheck()
    ? squares.find((sq) => {
        const p = chess.get(sq);
        return p?.type === "k" && p.color === chess.turn();
      })
    : undefined;

  const onKeyDown = useCallback(
    (e: KeyboardEvent<HTMLDivElement>) => {
      const i = squares.indexOf(focusSquare);
      let next = i;
      switch (e.key) {
        case "ArrowUp":
          next = i - 8;
          break;
        case "ArrowDown":
          next = i + 8;
          break;
        case "ArrowLeft":
          next = i % 8 === 0 ? i : i - 1;
          break;
        case "ArrowRight":
          next = i % 8 === 7 ? i : i + 1;
          break;
        case "Home":
          next = i - (i % 8);
          break;
        case "End":
          next = i - (i % 8) + 7;
          break;
        case "Escape":
          onEscape();
          return;
        default:
          return;
      }
      e.preventDefault();
      if (next < 0 || next > 63) return;
      const sq = squares[next];
      onFocusSquare(sq);
      const el = (e.currentTarget as HTMLElement).querySelector<HTMLButtonElement>(`[data-square="${sq}"]`);
      el?.focus();
    },
    [squares, focusSquare, onFocusSquare, onEscape],
  );

  return (
    <div className="relative aspect-square w-full rounded-[3.2%] shadow-[0_10.75px_25.8px_rgba(0,0,0,0.35)]">
      <div className="absolute inset-0 overflow-hidden rounded-[inherit]">
        <Image
          src="/figma/eternal-match/board-wood.jpg"
          alt=""
          fill
          priority
          sizes="(min-width: 1024px) 602px, (min-width: 640px) 560px, 100vw"
          className="select-none object-cover"
        />
        <div className="absolute inset-0 hidden bg-[#18123a]/[0.56] dark:block" />

        <div
          ref={ref}
          role="group"
          aria-label={label}
          onKeyDown={onKeyDown}
          className="absolute inset-0 grid grid-cols-8 grid-rows-8"
        >
          {squares.map((sq) => {
            const piece = chess.get(sq);
            const t = targets.get(sq);
            const isSelected = sq === selected;
            const isPicked = sq === target;
            const isLast = lastMove && (sq === lastMove.from || sq === lastMove.to);
            const arrived = lastMove?.to === sq;

            let name = squareName(chess, sq);
            if (isSelected) name += ", selected";
            if (isPicked) name += ", your pick";
            else if (t) name += t.capture ? ", capture available" : ", legal move";
            if (sq === checkSquare) name += ", in check";
            if (isLast) name += ", last move";

            return (
              <button
                key={sq}
                type="button"
                data-square={sq}
                tabIndex={sq === focusSquare ? 0 : -1}
                aria-label={name}
                onClick={() => {
                  onFocusSquare(sq);
                  onSquare(sq);
                }}
                className="group relative outline-none focus-visible:outline-none"
              >
                {isLast && <span aria-hidden className="absolute inset-0 bg-[#767cb0]/50 dark:bg-[#9678b2]/[0.47]" />}
                {sq === checkSquare && (
                  <span
                    aria-hidden
                    className="absolute inset-0 bg-[radial-gradient(circle,rgba(168,50,42,0.85)_0%,rgba(168,50,42,0.35)_55%,rgba(168,50,42,0)_75%)]"
                  />
                )}
                {/* "Selected · Bishop b5" 313:32471 and "Picked · a4" 313:32478 */}
                {isSelected && (
                  <span aria-hidden className="absolute inset-0 border-[3px] border-gold bg-gold/[0.38] md:border-4" />
                )}
                {isPicked && (
                  <span aria-hidden className="absolute inset-0 border-[4px] border-gold bg-gold/50 md:border-[5px]" />
                )}
                {piece && (
                  <img
                    key={arrived ? `arrive-${moveKey}` : "still"}
                    src={pieceSrc(piece.color, piece.type)}
                    alt=""
                    draggable={false}
                    className={`pointer-events-none absolute left-[5.7%] top-[5.7%] h-[88.6%] w-[88.6%] max-w-none select-none ${
                      arrived ? "em-arrive" : ""
                    }`}
                  />
                )}
                {/* "Move · d3" dot 313:32474 and "Capture · c6" ring 313:32477 */}
                {t && !isPicked && !t.capture && (
                  <span
                    aria-hidden
                    className="absolute left-1/2 top-1/2 size-[30%] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white/85 bg-gold/90"
                  />
                )}
                {t && !isPicked && t.capture && (
                  <span aria-hidden className="absolute inset-[5%] rounded-full border-[3px] border-gold/95 md:border-[5px]" />
                )}
                {/* Keyboard focus: inset far enough to clear the rim on edge squares. */}
                <span
                  aria-hidden
                  className="absolute inset-[13%] rounded-[3px] opacity-0 shadow-[0_0_0_3px_rgb(var(--ink)),0_0_0_5px_rgb(var(--surface)/0.8)] group-focus-visible:opacity-100"
                />
              </button>
            );
          })}
        </div>
      </div>
      {/* Rim sits over the outer squares, as in the design. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[inherit] border-[5px] border-[#4d2b12] sm:border-[7px] lg:border-[8.6px]"
      />
    </div>
  );
});

export default Board;
