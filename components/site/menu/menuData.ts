/**
 * Static copy + decoration for the Log Pose menu (Figma 07.3 · 161:2309 / 161:3887).
 * Menu rows come from `navItems` in lib/site.ts.
 */

export const menuCopy = {
  eyebrow: "— CHART YOUR COURSE —",
  title: "The Log Pose",
  subtitle: "Tap a name and the compass swings you there.",
  hint: "tap the bottle again to roll it back up",
  themeGroupLabel: "Choose your island",
  skypiea: "Skypiea  ☀",
  thrillerBark: "Thriller Bark  ☾",
  poster: {
    name: "NAIMAT",
    tagline: "PRODUCT DESIGNER  ·  OPEN TO WORK",
    photoAlt: "Black-and-white portrait of Naimat in a headscarf",
  },
};

/** Total open / close lengths in ms (keep in sync with menu.css). */
export const MENU_OPEN_MS = 850;
export const MENU_CLOSE_MS = 620;

/** Parchment is 912×760 in the frame; positions are stored as % so it adapts to any size. */
const PW = 912;
const PH = 760;

type Stain = { src: string; left: string; top: string; width: number; height: number; inset: string };

const stain = (i: number, left: number, top: number, width: number, height: number, inset: string): Stain => ({
  src: `/figma/menu/stain-${i}.svg`,
  left: `${((left / PW) * 100).toFixed(2)}%`,
  top: `${((top / PH) * 100).toFixed(2)}%`,
  width,
  height,
  inset,
});

export const stains: Stain[] = [
  stain(0, 506.65, 255.14, 168.33, 103.742, "-21.21% -13.07%"),
  stain(1, 144.92, 284.87, 180.258, 102.449, "-21.47% -12.2%"),
  stain(2, 230.54, 682.67, 145.809, 132.113, "-16.65% -15.09%"),
  stain(3, 635.71, 493.86, 220.387, 171.713, "-12.81% -9.98%"),
  stain(4, 118.77, 593.37, 87.909, 62.209, "-35.36% -25.03%"),
  stain(5, 51.81, 730.22, 248.592, 158.496, "-13.88% -8.85%"),
  stain(6, 140.84, 118.6, 203.393, 168.758, "-13.04% -10.82%"),
  stain(7, 370.31, 55.67, 185.12, 107.724, "-20.42% -11.88%"),
  stain(8, 225.14, 206.01, 166.212, 130.41, "-16.87% -13.24%"),
];

/** Faint horizontal paper fibres (y positions in the 760px-tall parchment). */
export const fibres = [
  17.85, 66.19, 106.26, 158.21, 207.38, 246.51, 294.66, 342.7, 385.63, 431.36, 476.34, 527.78, 572.48, 612.46, 667.12,
  712.19,
].map((y) => `${((y / PH) * 100).toFixed(2)}%`);
