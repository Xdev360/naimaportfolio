/**
 * Colour Clash copy, per island. Figma: Start 155:1375 / 155:1566,
 * Play 155:1428 / 155:1674, Game over 155:1501 / 155:1802.
 */
export type Island = "light" | "dark";

export const colourClashCopy = {
  title: "Colour Clash",
  back: { href: "/playdeck", label: "Back to the Playdeck", short: "Playdeck" },
  place: { light: "Game 001 · Skypiea", dark: "Game 001 · Thriller Bark" } satisfies Record<Island, string>,
  start: {
    eyebrow: "GAME 001 · HIDDEN ABOARD",
    // Design says "Five seconds per round"; the timer now shrinks each round, so the line says so.
    intro: {
      light: "Match colours and words, calmly, while the clouds drift by. Five seconds to start, less every round. Don't get tricked.",
      dark: "Match colours and words under pressure. Five seconds to start, less every round. The dead are watching. Don't get tricked.",
    } satisfies Record<Island, string>,
    rules: ["Read the colour name", "Tap the tile with that BACKGROUND", "Ignore the text colour. It lies."],
    cta: "Start the match ▸",
    board: "Leaderboard",
  },
  play: {
    prompt: "Find background:",
    hint: "Tap a tile. The words are not on your side.",
    keys: "Keys 1–4, or arrows + Enter",
  },
  over: {
    kicker: { light: "THE SKY WINS THIS ROUND", dark: "DAVY JONES GOT YOU" } satisfies Record<Island, string>,
    again: "Run it back ↺",
    home: { href: "/", label: "Back to portfolio" },
    share: "Copy my score",
    shareLine: (score: number) => `I scored ${score} on Colour Clash ⚓`,
  },
  board: {
    label: "TOP CREW · THIS DEVICE",
    empty: "No runs logged on this device yet. Play one to sign the crew list.",
    nameLabel: "Sign the log as",
    latestOutside: "This run",
  },
} as const;
