/**
 * Copy + layout data for the theme-switch cinematics (components/site/ThemeTransition.tsx).
 * Positions are taken from the 1440×900 Figma frames and stored as vw / vh so the scene scales.
 *   To dark  · 08.1 162:2932 · 08.2 162:3470 · 08.3 162:4363 (the octopus balloon)
 *   To light · 09.1 162:5246 · 09.2 162:5621 · 09.3 162:6010 (Brook)
 */

export const transitionCopy = {
  pill: { light: "☀ Skypiea", dark: "☾ Thriller Bark" },
  toDark: {
    status: "Sailing to Thriller Bark, the dark theme.",
    liftOff: "Hold on. The octopus is taking you to Thriller Bark.",
    flight: "Whoosh.",
    eyebrow: "THRILLER BARK · AFTER DARK",
    welcome: "Welcome aboard. Mind the ghosts.",
  },
  toLight: {
    status: "Sailing to Skypiea, the light theme.",
    rise: "Yo ho ho ho!",
    sweep: "Yo ho ho ho! Sunrise!",
    arrive: "Yo ho ho ho! Skypiea!",
    eyebrow: "SKYPIEA · CALM SKIES",
    welcome: "Blue skies. Light mode. Breathe out.",
  },
};

export type Streak = { left: string; top: string; width: string; height: number };

const FW = 1440;
const FH = 900;
const streak = (x: number, y: number, w: number, h: number): Streak => ({
  left: `${((x / FW) * 100).toFixed(2)}vw`,
  top: `${((y / FH) * 100).toFixed(2)}vh`,
  width: `${((w / FW) * 100).toFixed(2)}vw`,
  height: Math.round(h * 10) / 10,
});

/** 08.2 · white speed streaks (mid-flight). */
export const flightStreaks: Streak[] = [
  streak(1244.04, 364.07, 498.56, 2.65),
  streak(1285.69, 398.42, 694.93, 2.76),
  streak(1268.09, 612.44, 525.86, 3.45),
  streak(906.78, 92.55, 517.29, 3.9),
  streak(1143.99, 199.98, 839.59, 4.2),
  streak(1108.6, 541.9, 440.9, 2.96),
  streak(356.19, 615.84, 780.47, 3.04),
  streak(628.95, 467.47, 362.03, 4.19),
  streak(-64.21, 361.73, 467.04, 3.69),
  streak(552.26, 207.28, 488.1, 2.07),
  streak(700.58, 214.22, 862.24, 4.74),
  streak(149.64, 565.27, 404.29, 4.65),
  streak(1015, 100.2, 640.16, 2.99),
  streak(878.88, 673.56, 340.24, 4.84),
  streak(1270.16, 165.85, 652.65, 4.82),
  streak(1264.41, 787.93, 436.68, 4.8),
];

/** 09.2 · warm sunrise streaks (the dark gets swept away). */
export const sunriseStreaks: Streak[] = [
  streak(1211.85, 419.66, 618.17, 3.19),
  streak(774.98, 628.35, 533.68, 3.71),
  streak(1149.97, 669.55, 535.6, 3.18),
  streak(185.7, 479.31, 438.76, 2.56),
  streak(957.72, 130.72, 369.08, 2.04),
  streak(568.27, 491.67, 696.93, 2.7),
  streak(66.22, 676, 570.46, 4.16),
  streak(927.13, 427.9, 448.92, 4.27),
  streak(1053.23, 779.71, 836.03, 3.77),
  streak(373.4, 763.05, 813.26, 3.97),
  streak(203.2, 533.22, 573.21, 3.38),
  streak(684.86, 547.02, 752.91, 2.4),
  streak(627.25, 493.81, 367.18, 4.01),
  streak(1185.94, 200.03, 541.95, 4.38),
];

/** Everything the cinematics paint; preloaded after page load so the first switch doesn't flash. */
export const transitionImages = [
  "/figma/menu/bg-light.jpg",
  "/figma/menu/bg-dark.jpg",
  "/figma/transition/octopus.svg",
  "/figma/transition/brook.svg",
  "/figma/transition/ghost.svg",
  "/figma/transition/fog-front.svg",
  "/figma/transition/fog-front-2.svg",
  "/figma/transition/fog-rise.svg",
  "/figma/transition/golden-burst.svg",
  "/figma/transition/bubble-1.svg",
  "/figma/transition/bubble-2.svg",
  "/figma/transition/bubble-3.svg",
];
