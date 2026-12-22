/**
 * The Playdeck (LOG 05) · copy and links.
 * Figma: desktop 278:11640 (light) / 285:12377 (dark), mobile 345:39756 / 345:40430.
 */

/** What a shelf card's action does. Links navigate; the rest are wired in components/playdeck. */
export type PlaydeckAction =
  | { kind: "link"; href: string }
  /** Opens the site's Log Pose menu (the menu listens for `open-log-pose`). */
  | { kind: "open-menu" }
  /** Flips Skypiea ⇄ Thriller Bark with the sunset / sunrise transition. */
  | { kind: "switch-theme" }
  /** Clears the "cover seen" flag and sails back to the cover. */
  | { kind: "replay-intro" };

export type Experiment = {
  /** "001" … used for the jump chips, "EXP. 001" and the anchor id. */
  no: string;
  /** Short name for the jump chip. */
  chip: string;
  title: string;
  description: string;
  madeWith: string;
  /** The handwritten sticky tag on the thumbnail. */
  tag: string;
  cta: string;
  action: PlaydeckAction;
  /**
   * Thumbnail. Colour Clash is drawn in code; the rest are exports of the real screens
   * (light/dark where the screen differs per island).
   */
  preview: { kind: "colour-clash" } | { kind: "image"; light: string; dark?: string; alt: string };
};

/** sessionStorage key the Home cover uses to skip the intro once seen. */
export const COVER_SEEN_KEY = "cover-seen";
/** Window event the Log Pose menu listens for. */
export const OPEN_LOG_POSE_EVENT = "open-log-pose";

export const playdeckHeader = {
  log: "LOG 05 · THE PLAYDECK",
  numeral: "05",
  title: "The Playdeck",
  subtitle: "Games and gadgets I rig up for fun. Most run right here, so go ahead and play.",
};

export const featuredGame = {
  kicker: "GAME 001 · HIDDEN ABOARD",
  badge: "FEATURED GAME",
  title: "Colour Clash",
  description:
    "A Stroop-style test I built in Figma and Claude Code, because I like designing things you can play.",
  riggedIn: "Figma · Claude Code",
  cta: "Play it ▸",
  href: "/playdeck/colour-clash",
};

export const tickerWords = ["HIGH SCORE", "YOURS TO BEAT", "PRESS START", "ONE MORE ROUND"];

export const shelf = {
  kicker: "THE SHELF · FIVE EXPERIMENTS, ONE MORE LOADING",
  title: "Experiments",
};

export const experiments: Experiment[] = [
  {
    no: "001",
    chip: "Colour Clash",
    title: "Colour Clash",
    description: "A Stroop-style test I built in Figma and Claude Code, because I like designing things you can play.",
    madeWith: "Figma · Claude Code",
    tag: "beat my score?",
    cta: "Play it ▸",
    action: { kind: "link", href: "/playdeck/colour-clash" },
    preview: { kind: "colour-clash" },
  },
  {
    no: "002",
    chip: "Eternal Match",
    title: "The Eternal Match",
    description: "I built this chess game so people have a reason to come back to my portfolio and check who the winner is.",
    madeWith: "Figma",
    tag: "try not to lose",
    cta: "Take a look ▸",
    action: { kind: "link", href: "/playdeck/eternal-match" },
    preview: {
      kind: "image",
      light: "/figma/playdeck/preview-eternal-match-light.png",
      dark: "/figma/playdeck/preview-eternal-match-dark.png",
      alt: "The Eternal Match: a chess board beside the team panel, move timer and leading votes.",
    },
  },
  {
    no: "003",
    chip: "Log Pose menu",
    title: "The Log Pose menu",
    description: "A navigation demo where the menu points you somewhere instead of just listing pages. It’s also where the night switch lives.",
    madeWith: "Figma",
    tag: "one scroll, three stops",
    cta: "Unroll it ▸",
    action: { kind: "open-menu" },
    preview: {
      kind: "image",
      light: "/figma/playdeck/preview-log-pose-light.png",
      dark: "/figma/playdeck/preview-log-pose-dark.png",
      alt: "The Log Pose menu: an unrolled parchment scroll listing the site's chapters with a wanted poster.",
    },
  },
  {
    no: "004",
    chip: "Island switch",
    title: "The Island switch",
    description: "The sun sinks, the stars come out and the ship’s lanterns light up.",
    madeWith: "Figma",
    tag: "tap the icon",
    cta: "Switch it ▸",
    action: { kind: "switch-theme" },
    preview: {
      kind: "image",
      light: "/figma/playdeck/preview-island-switch.png",
      alt: "The same home hero side by side in the Skypiea day theme and the Thriller Bark night theme.",
    },
  },
  {
    no: "005",
    chip: "Grand Line intro",
    title: "The Grand Line intro",
    description: "A cover that opens the voyage.",
    madeWith: "Figma",
    tag: "press begin",
    cta: "Replay it ▸",
    action: { kind: "replay-intro" },
    preview: {
      kind: "image",
      light: "/figma/playdeck/preview-grand-line.png",
      alt: "The Grand Line cover: the Naimat title over a pirate ship sailing through clouds.",
    },
  },
];

export const ideaCard = {
  kicker: "NEXT EXPERIMENT · LOADING",
  title: "This scroll is still blank.",
  description: "Got a game or gadget you want me to rig up? Tell me and it might land here next.",
  cta: "Send an idea ▸",
  href: "#contact",
};

export const backLink = { label: "← Back to the ship", href: "/" };
