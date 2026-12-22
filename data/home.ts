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
  { id: "crochet", caption: "Crochet", alt: "A half-finished brown, orange and cream crochet piece on the hook, beside a ball of cream yarn and black scissors", src: `${A}/polaroid-crochet.webp`, rotate: 7, cx: 140.26, cy: 261.72 },
  { id: "vintage", caption: "Vintage", alt: "A rail of pastel and plaid vintage shirts in a thrift shop", src: `${A}/polaroid-vintage.webp`, rotate: -4, cx: 280, cy: 552.85 },
  { id: "rubix", caption: "Rubix Cube", alt: "A hand holding up a Rubik's cube with the green, yellow and red sides nearly solved", src: `${A}/polaroid-rubix.webp`, rotate: -4, cx: 1440 - 1160, cy: 517.1, fromRight: true },
  { id: "tea", caption: "Tea", alt: "A hand holding a cup of iced red fruit tea with a bright blue straw, in a car", src: `${A}/polaroid-tea.webp`, rotate: 3, cx: 154.64, cy: 795.47 },
  { id: "me", caption: "The designer", alt: "Illustrated portrait of Naimat in a white hijab, taking a selfie in a busy park", src: `${A}/polaroid-me.webp`, rotate: -6, cx: 1440 - 1267.67, cy: 242.24, fromRight: true, large: true },
  { id: "croissant", caption: "Croissant", alt: "Golden home-baked croissants cooling on baking paper", src: `${A}/polaroid-croissant.webp`, rotate: 5, cx: 1440 - 1263.96, cy: 799.69, fromRight: true },
];

export const aboutParagraphs = [
  "I'm blunt, curious, and always questioning how things can be better. I enjoy exploring ideas, challenging limitations, and finding the details that make a design stand out.",
  "I think beyond screens. I'm interested in how brands communicate, how people interact with products, and how thoughtful design brings everything together.",
  "When I'm not designing, I'm probably watching movies, exploring a new interest, baking, crocheting, or falling into another unnecessary research rabbit hole.",
];

/* ------------------------------------------------------------------ */
/* Treasure chest · showcase stage 1440 × 989 (Figma 269:14239)        */
/* ------------------------------------------------------------------ */

export type ChestMockup = { id: string; left: number; top: number; width: number; height: number; slug: string; alt: string };

/** z-order bottom → top; all sit between the chest back and the chest front, except `behind`. */
export const chestMockupBehind: ChestMockup = {
  id: "eco-welcome", left: 387.19, top: 237.01, width: 274, height: 427, slug: "eco-garden", alt: "Eco Garden welcome screen on a phone: baskets of vegetables and fruit above the line 'Fresh from the farm to your door'",
};

export const chestMockups: ChestMockup[] = [
  { id: "haven-listing", left: 179.03, top: 309.22, width: 134, height: 219, slug: "haven-estates", alt: 'Haven Estates listing on a phone: a four-bedroom detached house with its price and an enquiry button' },
  { id: "haven-website", left: 524.76, top: 54.56, width: 283, height: 201, slug: "haven-estates", alt: "Haven Estates website on a laptop: 'Every great move starts with the right property' above a property search" },
  { id: "smartsmb-logo", left: 810.25, top: 305.58, width: 302, height: 221, slug: "smartsmb", alt: 'SmartSMB Advisory brand guide on a desktop monitor, open at the primary logo' },
  { id: "events-ai", left: 382.18, top: 135.03, width: 224, height: 387, slug: "event", alt: 'Events app on a phone showing an AI Insight summary for a venue' },
  { id: "chatgrow-reservations", left: 345.64, top: 280.2, width: 234, height: 174, slug: "chatgrow", alt: 'ChatGrow reservations calendar on a laptop, with bookings laid out by room and date' },
  { id: "smartsmb-palette", left: 791.93, top: 261.63, width: 207, height: 151, slug: "smartsmb", alt: 'SmartSMB Advisory brand guide on a desktop monitor, open at the navy, gold and green colour palette' },
  { id: "eco-category", left: 683.21, top: 222.84, width: 274, height: 427, slug: "eco-garden", alt: 'Eco Garden vegetables category on a phone, with leafy greens, peppers and garden baskets to add' },
  { id: "eco-home", left: 535.8, top: 166.4, width: 264, height: 478, slug: "eco-garden", alt: "Eco Garden home screen on a phone: 'What is fresh today?' with this week's produce" },
  { id: "ideasha-explore", left: 718.87, top: 165.82, width: 283, height: 385, slug: "ideasha", alt: 'Two phones side by side: a venue explore screen in front of the Ideasha explore feed' },
  { id: "chatgrow-dashboard", left: 250.19, top: 259.65, width: 363, height: 260, slug: "chatgrow", alt: 'ChatGrow hotel dashboard on a laptop with occupancy, revenue and room charts' },
];

/* ------------------------------------------------------------------ */
/* What is inside the chest                                             */
/* Role, mockups and one-liners come from data/treasure.ts.             */
/* ------------------------------------------------------------------ */

export type Flagship = {
  slug: string;
  /** TODO(owner): one sentence each. While null, the card shows a visible [TODO] placeholder. */
  problem: string | null;
  outcome: string | null;
};

export const flagships: Flagship[] = [
  { slug: "chatgrow", problem: null, outcome: null },
  { slug: "ideasha", problem: null, outcome: null },
  { slug: "smartsmb", problem: null, outcome: null },
];

export const sideIslands: { slug: string; name: string }[] = [
  { slug: "event", name: "Events" },
  { slug: "haven-estates", name: "Haven Estates" },
  { slug: "eco-garden", name: "Eco Garden" },
];

/** The Grand Line map: island positions on a 1700 × 700 sea, in sailing order. */
export type Island = { slug: string; name: string; x: number; y: number; art: "bell" | "bulb" | "flag" | "tent" | "house" | "palm"; big?: boolean };

export const islands: Island[] = [
  { slug: "chatgrow", name: "ChatGrow", x: 230, y: 430, art: "bell", big: true },
  { slug: "ideasha", name: "Ideasha", x: 520, y: 210, art: "bulb", big: true },
  { slug: "smartsmb", name: "SmartSMB", x: 800, y: 470, art: "flag", big: true },
  { slug: "event", name: "Events", x: 1040, y: 190, art: "tent" },
  { slug: "haven-estates", name: "Haven Estates", x: 1270, y: 450, art: "house" },
  { slug: "eco-garden", name: "Eco Garden", x: 1500, y: 230, art: "palm" },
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
  /** Two letters for the portrait; defaults to the name's initials. */
  initials?: string;
  /** Optional photo, e.g. "/images/crew/name.webp". Initials are drawn without one. */
  photo?: string;
};

/**
 * Real quotes only. Each entry becomes one mini wanted poster, with the quote as the "crime".
 * TODO(owner): add 2 to 3 real testimonials. While the list is empty the section shows one
 * clearly marked placeholder poster. The empty Vivre Card always comes last.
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
  body: "A Stroop-style test I built in Figma and Claude Code, because I like designing things you can play.",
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

export const experiments: { eyebrow: string; title: string; body: string; href: string | null }[] = [
  {
    eyebrow: "GAME 002 · CHESS",
    title: "The Eternal Match",
    body: "I built this chess game so people have a reason to come back to my portfolio and check who the winner is.",
    href: "/playdeck/eternal-match",
  },
  {
    eyebrow: "GAME 003 · NAVIGATION",
    title: "The Log Pose menu",
    body: "A navigation demo where the menu points you somewhere instead of just listing pages. It's also where the night switch lives.",
    /** null opens the Log Pose menu itself. */
    href: null,
  },
];

/* ------------------------------------------------------------------ */
/* Voyages                                                              */
/* ------------------------------------------------------------------ */

export const availability = "Open to full-time roles.";

export const voyages = [
  { dates: "MAR 2026 — PRESENT", role: "Product Designer / Creative Associate", company: "STAX Software" },
  { dates: "AUG 2025 — PRESENT", role: "Graphics Designer", company: "TENJO Designs" },
  { dates: "JUL 2026 — PRESENT", role: "Product Designer", company: "Wintech Studio" },
];

/* ------------------------------------------------------------------ */
/* Hero poster + ship's ledger                                          */
/* ------------------------------------------------------------------ */

export const wanted = {
  name: "NAIMAT",
  crime: "For designing products without ceilings",
  bounty: 6,
  bountyUnit: "projects shipped",
  subline: "3 years designing product strategy, UI/UX and brand identity for startups and businesses.",
};

export const ledger: { label: string; value: string | number; unit?: string }[] = [
  { label: "Projects in the chest", value: 6 },
  { label: "Disciplines", value: "Product / UI/UX / Brand" },
  { label: "Currently shipping at", value: 3, unit: "companies" },
  { label: "Years designing", value: 3 },
];

/* ------------------------------------------------------------------ */
/* Crew roles (Log 04)                                                  */
/* ------------------------------------------------------------------ */

export const crewRoles: { role: string; icon: "navigator" | "shipwright" | "cook" | "sniper"; line: string }[] = [
  { role: "Navigator", icon: "navigator", line: "Product strategy and research." },
  { role: "Shipwright", icon: "shipwright", line: "UI/UX and prototyping." },
  { role: "Cook", icon: "cook", line: "Brand identity." },
  { role: "Sniper", icon: "sniper", line: "Detail and polish. Spacing, states, edge cases. The stuff people only notice when it's wrong." },
];
