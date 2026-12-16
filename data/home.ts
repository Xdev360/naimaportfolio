/**
 * Home page content (Figma "01 Home" 154:1252 / 154:1645, mobile 341:29114 / 341:33575).
 * Copy is taken verbatim from the design. Positions are in the 1440px desktop frame.
 */

const A = "/figma/home";

/* ------------------------------------------------------------------ */
/* About · "Always on my desk" polaroids                               */
/* cx / cy = centre of the polaroid in the 1440 × 980 About section.   */
/* Vintage and Rubix sit further out than the frame so they clear the  */
/* paragraph column down to 1280px.                                     */
/* Right-hand ones are anchored from the right edge (fromRight).       */
/* ------------------------------------------------------------------ */

export type Polaroid = {
  id: string;
  caption: string;
  alt: string;
  src: string;
  rotate: number;
  cx: number;
  cy: number;
  fromRight?: boolean;
  /** The "Me" polaroid is drawn 1.1416× larger on desktop. */
  large?: boolean;
};

export const polaroids: Polaroid[] = [
  { id: "crochet", caption: "Crochet", alt: "A crochet project in progress", src: `${A}/polaroid-crochet.webp`, rotate: 7, cx: 140.26, cy: 261.72 },
  { id: "vintage", caption: "Vintage", alt: "Racks of vintage clothes in a thrift shop", src: `${A}/polaroid-vintage.webp`, rotate: -4, cx: 280, cy: 552.85 },
  { id: "rubix", caption: "Rubix Cube", alt: "A hand holding a Rubik's cube", src: `${A}/polaroid-rubix.webp`, rotate: -4, cx: 1440 - 1160, cy: 517.1, fromRight: true },
  { id: "tea", caption: "Tea", alt: "An iced fruit tea with a blue straw", src: `${A}/polaroid-tea.webp`, rotate: 3, cx: 154.64, cy: 795.47 },
  { id: "me", caption: "The designer", alt: "Illustrated portrait of Naimat in a white hijab", src: `${A}/polaroid-me.webp`, rotate: -6, cx: 1440 - 1267.67, cy: 242.24, fromRight: true, large: true },
  { id: "croissant", caption: "Croissant", alt: "A batch of home-baked croissants", src: `${A}/polaroid-croissant.webp`, rotate: 5, cx: 1440 - 1263.96, cy: 799.69, fromRight: true },
];

export const aboutParagraphs = [
  "I'm blunt, curious, and always questioning how things can be better. I enjoy exploring ideas, challenging limitations, and finding the details that make a design stand out.",
  "I think beyond screens. I'm interested in how brands communicate, how people interact with products, and how thoughtful design brings everything together.",
  "When I'm not designing, I'm probably watching movie, exploring a new interest, baking, crocheting, or falling into another unnecessary research rabbit hole.",
];

/* ------------------------------------------------------------------ */
/* Treasure chest · showcase stage 1440 × 989 (Figma 269:14239)        */
/* ------------------------------------------------------------------ */

export type ChestMockup = { id: string; left: number; top: number; width: number; height: number; slug: string };

/** z-order bottom → top; all sit between the chest back and the chest front, except `behind`. */
export const chestMockupBehind: ChestMockup = {
  id: "eco-welcome", left: 387.19, top: 237.01, width: 274, height: 427, slug: "eco-garden",
};

export const chestMockups: ChestMockup[] = [
  { id: "haven-listing", left: 179.03, top: 309.22, width: 134, height: 219, slug: "haven-estates" },
  { id: "haven-website", left: 524.76, top: 54.56, width: 283, height: 201, slug: "haven-estates" },
  { id: "smartsmb-logo", left: 810.25, top: 305.58, width: 302, height: 221, slug: "smartsmb" },
  { id: "events-ai", left: 382.18, top: 135.03, width: 224, height: 387, slug: "event" },
  { id: "chatgrow-reservations", left: 345.64, top: 280.2, width: 234, height: 174, slug: "chatgrow" },
  { id: "smartsmb-palette", left: 791.93, top: 261.63, width: 207, height: 151, slug: "smartsmb" },
  { id: "eco-category", left: 683.21, top: 222.84, width: 274, height: 427, slug: "eco-garden" },
  { id: "eco-home", left: 535.8, top: 166.4, width: 264, height: 478, slug: "eco-garden" },
  { id: "ideasha-explore", left: 718.87, top: 165.82, width: 283, height: 385, slug: "ideasha" },
  { id: "chatgrow-dashboard", left: 250.19, top: 259.65, width: 363, height: 260, slug: "chatgrow" },
];

export type ChestLabel = { name: string; tag: string; slug: string; left: number; top: number; width: number };

export const chestLabels: ChestLabel[] = [
  { name: "ChatGrow", tag: "HOTEL DASHBOARD", slug: "chatgrow", left: 171, top: 266, width: 259.2 },
  { name: "Events", tag: "MOBILE APP", slug: "event", left: 402.6, top: 119.6, width: 181.2 },
  { name: "Ideasha", tag: "SOCIAL APP", slug: "ideasha", left: 778.2, top: 167.6, width: 190.8 },
  { name: "SmartSMB", tag: "BRAND IDENTITY", slug: "smartsmb", left: 1009.8, top: 308, width: 259.2 },
  { name: "Haven Estates", tag: "REAL ESTATE", slug: "haven-estates", left: 520, top: 14, width: 254 },
];

/** Coins, gems and sparks. size = wrapper box, inner = svg box (rotated inside). */
export type Loot = { src: string; left: number; top: number; w: number; h: number; iw?: number; ih?: number; rotate?: number; kind: "coin" | "gem" | "spark" };

export const chestLoot: Loot[] = [
  { kind: "coin", src: `${A}/coin-1.svg`, left: 117.44, top: 799, w: 54.56, h: 54.56, iw: 46, ih: 46, rotate: 12 },
  { kind: "coin", src: `${A}/coin-2.svg`, left: 195, top: 852.64, w: 50.4, h: 50.4, iw: 40, ih: 40, rotate: -18 },
  { kind: "coin", src: `${A}/coin-3.svg`, left: 91, top: 905.03, w: 41.76, h: 41.76, iw: 38, ih: 38, rotate: -6 },
  { kind: "coin", src: `${A}/coin-4.svg`, left: 147.95, top: 927, w: 56.4, h: 56.4, iw: 44, ih: 44, rotate: 20 },
  { kind: "gem", src: `${A}/gem-5.svg`, left: 65.79, top: 720.11, w: 45.6, h: 42.19, iw: 40, ih: 35.79, rotate: 10 },
  { kind: "gem", src: `${A}/gem-6.svg`, left: 233, top: 756.56, w: 40.35, h: 37.74, iw: 34, ih: 30.42, rotate: -14 },
  { kind: "spark", src: `${A}/spark-7.svg`, left: 115, top: 364, w: 30, h: 30 },
  { kind: "spark", src: `${A}/spark-8.svg`, left: 240, top: 517, w: 20, h: 20 },
  { kind: "spark", src: `${A}/spark-9.svg`, left: 62, top: 540, w: 16, h: 16 },
  { kind: "coin", src: `${A}/coin-10.svg`, left: 1267, top: 803.44, w: 54.56, h: 54.56, iw: 46, ih: 46, rotate: -12 },
  { kind: "coin", src: `${A}/coin-11.svg`, left: 1192.64, top: 879, w: 50.4, h: 50.4, iw: 40, ih: 40, rotate: 18 },
  { kind: "coin", src: `${A}/coin-12.svg`, left: 1307.03, top: 923, w: 41.76, h: 41.76, iw: 38, ih: 38, rotate: 6 },
  { kind: "coin", src: `${A}/coin-13.svg`, left: 1233, top: 925.95, w: 56.4, h: 56.4, iw: 44, ih: 44, rotate: -20 },
  { kind: "gem", src: `${A}/gem-14.svg`, left: 1328, top: 727.16, w: 45.6, h: 42.19, iw: 40, ih: 35.79, rotate: -10 },
  { kind: "gem", src: `${A}/gem-15.svg`, left: 1165.64, top: 778.79, w: 40.35, h: 37.74, iw: 34, ih: 30.42, rotate: 14 },
  { kind: "spark", src: `${A}/spark-7.svg`, left: 1295, top: 378, w: 30, h: 30 },
  { kind: "spark", src: `${A}/spark-8.svg`, left: 1180, top: 531, w: 20, h: 20 },
  { kind: "spark", src: `${A}/spark-9.svg`, left: 1362, top: 554, w: 16, h: 16 },
];

/* ------------------------------------------------------------------ */
/* Crew · testimonials                                                 */
/* ------------------------------------------------------------------ */

export type Testimonial = {
  /** The client's or teammate's own words, exactly as they gave them. */
  quote: string;
  name: string;
  /** e.g. "Founder · ChatGrow" */
  role: string;
  /** Two letters for the avatar circle; defaults to the name's initials. */
  initials?: string;
};

/**
 * Real quotes only. The section renders one Vivre card per entry, plus the
 * "This scroll is still blank" invite card, which is always shown.
 * Up to three entries fit on one row on desktop.
 *
 * Example (do not uncomment until you have a real, approved quote):
 *
 * {
 *   quote: "Naimat asked the questions nobody else did, and the product is better for it.",
 *   name: "Full Name",
 *   role: "Founder · Company",
 * },
 */
export const testimonials: Testimonial[] = [];

/* ------------------------------------------------------------------ */
/* Sailing code · three scrolls (Figma 154:1469)                       */
/* ------------------------------------------------------------------ */

/** insetV / insetH: how far (in %) the blurred SVG bleeds past its box, top/bottom and left/right. */
export type Stain = { n: number; left: number; top: number; w: number; h: number; insetV: number; insetH: number };

export type CodeScroll = {
  kicker: string;
  title: string;
  body: string;
  chips: { label: string; href?: string }[];
  logHref: string;
  stains: Stain[];
};

const s = (n: number, left: number, top: number, w: number, h: number, insetV: number, insetH: number): Stain => ({ n, left, top, w, h, insetV, insetH });

export const codeScrolls: CodeScroll[] = [
  {
    kicker: "一 · WAY 01",
    title: "I poke at the idea first",
    body: "Before I draw anything I ask who it is for, what could go wrong, and what already exists.",
    chips: [
      { label: "Events app", href: "/treasure/event" },
      { label: "Eco Garden", href: "/treasure/eco-garden" },
    ],
    logHref: "/treasure/event",
    stains: [
      s(0, 85.09, 283.03, 96.331, 58.624, 34.12, 20.76),
      s(1, 87.54, 207.61, 85.459, 83.848, 23.85, 23.4),
      s(2, 85.61, 300.64, 183.008, 157.342, 12.71, 10.93),
      s(3, 229.47, 69.72, 52.374, 49.737, 40.21, 38.19),
      s(4, 146.76, 344.34, 82.876, 54.681, 36.58, 24.13),
      s(5, 22.68, 313.6, 98.65, 64.951, 30.79, 20.27),
    ],
  },
  {
    kicker: "二 · WAY 02",
    title: "I design the whole brand",
    body: "I think in brands, not screens: voice, type and colour first, then the pixels.",
    // Tenjo has no case study on the site yet, so its chip is not a link.
    chips: [{ label: "Tenjo" }],
    logHref: "/treasure/smartsmb",
    stains: [
      s(6, 129.42, 259.92, 101.912, 53.66, 37.27, 19.62),
      s(7, 40.19, 199.87, 94.318, 70.331, 28.44, 21.2),
      s(8, 143.96, 171.57, 124.712, 108.184, 18.49, 16.04),
      s(9, 8.48, 319.67, 95.008, 63.773, 31.36, 21.05),
      s(10, 35.21, 56.24, 150.824, 113.285, 17.65, 13.26),
      s(11, 168.72, 401.86, 137.035, 101.168, 19.77, 14.59),
    ],
  },
  {
    kicker: "三 · WAY 03",
    title: "I stay until it is used",
    body: "Shipping is the start. I watch real people use it and fix whatever trips them.",
    chips: [
      { label: "ChatGrow", href: "/treasure/chatgrow" },
      { label: "Ideasha", href: "/treasure/ideasha" },
    ],
    logHref: "/treasure/chatgrow",
    stains: [
      s(12, 171.34, 236.81, 107.494, 101.527, 19.7, 18.61),
      s(13, 211.16, 192.13, 103.176, 52.642, 37.99, 19.38),
      s(14, 215.2, 42.51, 66.415, 58.126, 34.41, 30.11),
      s(15, 38.26, 139.62, 137.642, 122.89, 16.27, 14.53),
      s(16, 190.67, 198.13, 78.772, 66.359, 30.14, 25.39),
      s(17, 108.55, 60.12, 175.421, 143.516, 13.94, 11.4),
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Playdeck                                                             */
/* ------------------------------------------------------------------ */

export const featuredGame = {
  eyebrow: "GAME 001 · HIDDEN ABOARD",
  title: "Colour Clash",
  body: "A Stroop test with a pirate's attitude. Find the tile whose background matches the colour name, while the words lie to you. Five seconds a round. Your best streak stays on this device.",
  meta: "Figma · Claude Code",
  href: "/playdeck/colour-clash",
  cta: "Play it ▸",
};

/** The static preview tiles: word shown vs. background colour. */
export const clashTiles = [
  { word: "BLUE", bg: "#e8252b", fg: "#ffffff" },
  { word: "RED", bg: "#4ad2e0", fg: "#e7c331" },
  { word: "GREEN", bg: "#3ba236", fg: "#e8252b" },
  { word: "YELLOW", bg: "#e7c331", fg: "#4ad2e0" },
];

export const experiments = [
  {
    eyebrow: "GAME 002 · CHESS",
    title: "The Eternal Match",
    body: "A quiet game of chess against a ghost. Choose your side, then try not to lose to the dead.",
    href: "/playdeck/eternal-match",
  },
  {
    eyebrow: "GAME 003 · NAVIGATION",
    title: "The Log Pose menu",
    body: "A hanging-scroll menu that always points at the next chapter.",
    href: "/playdeck",
  },
];

/* ------------------------------------------------------------------ */
/* Voyages                                                              */
/* ------------------------------------------------------------------ */

export const voyages = [
  { dates: "MAR 2026 — PRESENT", role: "Product Designer / Creative Associate", company: "STAX Software Company" },
  { dates: "AUG 2025 — PRESENT", role: "Graphics Designer", company: "TENJO Designs" },
  { dates: "JUL — PRESENT", role: "Product Designer", company: "Wintech Studio" },
];
