/**
 * The Eternal Match copy. Figma: Choose a side 310:27195 / 310:27370, The board 311:27150 / 311:27319,
 * Pick a move 313:30598 / 313:32488, Vote locked 313:34398 / 313:36298.
 *
 * The design imagines a live, crowd-voted match ("128 pirates aboard", live vote shares,
 * a shared countdown). There is no backend, so this is an honest single-player version:
 * you against "the ghost", a small engine running in your browser.
 */
import type { Side } from "./engine/game";

export const TEAM: Record<Side, { name: string; colour: string; tagline: string }> = {
  w: { name: "Team Skypiea", colour: "WHITE", tagline: "WHITE · MOVES FIRST" },
  b: { name: "Team Thriller Bark", colour: "BLACK", tagline: "BLACK · THE DEAD" },
};

export const eternalMatchCopy = {
  title: "The Eternal Match",
  back: { href: "/playdeck", label: "Back to The Playdeck", short: "Playdeck" },
  place: { light: "Game 002 · Skypiea", dark: "Game 002 · Thriller Bark" },

  choose: {
    eyebrow: "GAME 002 · CHESS AGAINST A GHOST",
    intro: "A quiet game of chess against a ghost. Choose your side, then try not to lose to the dead.",
    sidesLabel: "Choose your side",
    start: "Take the board ▸",
    // Design: "Next move locks in 02:14:09 · 128 pirates aboard" (no live crew exists).
    footnote: "One ghost aboard · your match is saved on this device",
  },

  board: {
    // Design: "GAME 002 · LIVE · 128 PIRATES ABOARD".
    eyebrow: "GAME 002 · VS THE GHOST",
    you: "YOU",
    ghost: "THE GHOST",
    toMove: "TO MOVE",
    waiting: "WAITING",
    thinking: "THINKING…",
    // Design: "NEXT MOVE LOCKS IN" countdown. Here: a friendly, cosmetic clock that only counts.
    clockYours: "TIME ON THIS MOVE",
    clockGhost: "THE GHOST IS THINKING",
    clockOver: "RESULT",
    // Design: "LEADING MOVES · LIVE VOTES".
    readLabel: "THE GHOST'S READ · TOP MOVES",
    readHint: "Bar = your chances after that move, as the ghost sees it. Tap one to pick it.",
    readWaiting: "The ghost is reading the board…",
    readIdle: "The ghost reads your options when it's your move.",
    logLabel: "Move log",
    logEmpty: "No moves yet. Skypiea opens.",
    makeMove: "Make a move →",
    newMatch: "New match",
    confirmNew: "Tap again to start over",
  },

  pick: {
    eyebrow: (team: string) => `YOUR VOTE · ${team.toUpperCase()}`,
    help: "Tap another glowing square to change your mind. Nothing moves until you lock it in.",
    promoteLabel: "Promote to",
    lock: "Lock my vote ▸",
    cancel: "Cancel",
  },

  locked: {
    eyebrow: (team: string) => `VOTE LOCKED · ${team.toUpperCase()}`,
    // Design: "Ba4 is in the pile." / "You and 38 other pirates backed it…"
    title: (san: string) => `${san} is on the board.`,
    thinking: "The ghost is weighing its reply. Your match saves on this device, so it'll keep.",
    back: "Back to the board",
  },

  over: {
    eyebrowWin: "THE DEAD ARE BEATEN",
    eyebrowLoss: "THE GHOST WINS THIS ONE",
    eyebrowDraw: "THE MATCH IS DRAWN",
    win: "Checkmate. You win.",
    loss: "Checkmate. The ghost wins.",
    stalemate: "Stalemate. Nobody wins.",
    draw: (reason: string) => `A draw, by ${reason}.`,
    body: "The match is over, but the ghost is always up for another.",
    again: "New match ▸",
  },

  playdeck: "Back to The Playdeck",
} as const;
