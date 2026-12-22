/**
 * Treasure (projects) — the six case studies and the All treasure list.
 *
 * Figma sources (file qFLfKnlTEQ5m84StQCvBrA):
 *   All treasure      230:4670 (light) · 242:5121 (dark) · 345:33042 / 345:36408 (mobile)
 *   Case studies      01 276:7760 · 02 276:10380 · 03 276:11128 · 04 276:13210 · 05 276:12270 · 06 276:11800
 *                     (dark 277:9694 · 277:12884 · 277:13910 · 277:17228 · 277:15956 · 277:14860)
 *
 * All copy is taken word for word from the frames. Edit it here, not in components.
 *
 * Mockup images are the Figma renders of each "Mockup · …" frame at 2x, with a transparent
 * background so one file works on both themes. `box` is where the device itself sits inside
 * the PNG (the rest is its drop shadow), in image pixels.
 */

export type MockupId =
  | "chatgrow-dashboard"
  | "chatgrow-reservations"
  | "smartsmb-logo-page"
  | "smartsmb-colour-palette"
  | "haven-website"
  | "haven-admin"
  | "haven-listing"
  | "ideasha-feed"
  | "ideasha-explore"
  | "ideasha-remix"
  | "event-home"
  | "event-ai-insight"
  | "event-chat"
  | "eco-website"
  | "eco-welcome"
  | "eco-home"
  | "eco-category";

export type MockupAsset = {
  src: string;
  /** Natural PNG size (2x render). */
  width: number;
  height: number;
  /** Device bounds inside the PNG: [left, top, right, bottom] in image px. */
  box: [number, number, number, number];
  alt: string;
};

const m = (id: MockupId, width: number, height: number, box: MockupAsset["box"], alt: string): MockupAsset => ({
  src: `/figma/treasure/${id}.png`,
  width,
  height,
  box,
  alt,
});

export const mockups: Record<MockupId, MockupAsset> = {
  "chatgrow-dashboard": m("chatgrow-dashboard", 1136, 773, [29, 34, 1106, 691], "ChatGrow hotel dashboard on a laptop, with occupancy, revenue, arrivals and room charts"),
  "chatgrow-reservations": m("chatgrow-reservations", 808, 560, [26, 28, 782, 490], "ChatGrow reservations calendar on a laptop, with bookings laid out by room and date"),
  "smartsmb-logo-page": m("smartsmb-logo-page", 1039, 748, [62, 31, 976, 712], "SmartSMB Advisory brand guide on a desktop monitor, open at the primary logo"),
  "smartsmb-colour-palette": m("smartsmb-colour-palette", 788, 559, [62, 31, 726, 523], "SmartSMB Advisory brand guide on a desktop monitor, open at the navy, gold and green colour palette"),
  "haven-website": m("haven-website", 874, 597, [23, 27, 851, 532], "Haven Estates website on a laptop: 'Every great move starts with the right property' above a property search"),
  "haven-admin": m("haven-admin", 852, 580, [22, 26, 829, 518], "Haven Estates admin dashboard on a laptop, showing a table of property listings and their status"),
  "haven-listing": m("haven-listing", 529, 969, [96, 45, 453, 823], "Haven Estates listing on a phone: a four-bedroom detached house with its price and an enquiry button"),
  "ideasha-feed": m("ideasha-feed", 567, 1025, [89, 42, 478, 889], "Ideasha feed on a phone, with short ideas posted by the community"),
  "ideasha-explore": m("ideasha-explore", 671, 1120, [89, 25, 582, 1095], "Ideasha explore screen on a phone, with a spark of the day and trending ideas"),
  "ideasha-remix": m("ideasha-remix", 567, 1025, [89, 42, 478, 889], "Ideasha remix settings on a phone, choosing who can remix an idea"),
  "event-home": m("event-home", 567, 1025, [89, 42, 478, 889], "Events home screen on a phone, with popular venues and what is open this weekend"),
  "event-ai-insight": m("event-ai-insight", 671, 1120, [89, 25, 582, 1095], "Events app on a phone showing an AI Insight summary for a venue"),
  "event-chat": m("event-chat", 567, 1025, [89, 42, 478, 889], "Events chat with a venue on a phone, starting from a booking request"),
  "eco-website": m("eco-website", 920, 628, [24, 28, 896, 560], "Eco Garden website on a laptop: 'Fresh food, brought together' above a crate of vegetables"),
  "eco-welcome": m("eco-welcome", 510, 900, [89, 42, 421, 764], "Eco Garden welcome screen on a phone: 'Fresh from the farm to your door' with log in and create account"),
  "eco-home": m("eco-home", 616, 1067, [96, 45, 520, 968], "Eco Garden home screen on a phone: 'What is fresh today?' with this week's produce"),
  "eco-category": m("eco-category", 488, 900, [89, 42, 421, 764], "Eco Garden vegetables category on a phone, with greens, peppers and baskets to add"),
};

/** A mockup placed on a stage. x / y / w are in the stage's design units (Figma px). */
export type Placement = { id: MockupId; x: number; y: number; w: number };

export type Stage = { width: number; height: number; items: Placement[] };

export type Step = { title: string; text: string };

export type Screen = {
  /** "FIG. 1 · DASHBOARD" */
  caption: string;
  /** The device inside the 460px-tall figure frame. */
  item: Placement;
};

export type ProjectKind = "client" | "side";

export type Project = {
  slug: string;
  /** "01" … "06" */
  number: string;
  title: string;
  /** Short name used on the project switcher pills. */
  short: string;
  tagline: string;
  /** Eyebrow on the All treasure card, e.g. "HOTEL MANAGEMENT · PRODUCT DESIGNER". */
  category: string;
  kind: ProjectKind;
  /** One-line description on the All treasure card. */
  description: string;
  /** Main mockup image, for links/cards elsewhere (e.g. Home). */
  cover: string;
  /** Eyebrow above the case-study title. */
  eyebrow: string;
  meta: { role: string; platform: string; deliverables: string; tools: string };
  /** Hero panel (1120 × 560). */
  hero: Stage;
  heroCaption: string;
  /** Stage on the All treasure card (480 × 270). */
  card: Stage;
  problem: string;
  goal: string;
  steps: Step[];
  /** Width of each "Screens from the log" figure at 1440 (all are 460 tall). */
  screenWidth: number;
  screens: Screen[];
  treasure: string;
};

const HERO = { width: 1120, height: 560 };
const CARD = { width: 480, height: 270 };

export const allProjects: Project[] = [
  {
    slug: "chatgrow",
    number: "01",
    title: "ChatGrow",
    short: "ChatGrow",
    tagline: "Hotel operations in one calm dashboard.",
    category: "HOTEL MANAGEMENT · PRODUCT DESIGNER",
    kind: "client",
    description: "A hotel management system covering the dashboard, reservations and point-of-sale orders.",
    cover: mockups["chatgrow-dashboard"].src,
    eyebrow: "CASE STUDY 01 · HOTEL MANAGEMENT",
    meta: { role: "Product designer", platform: "Web app", deliverables: "Dashboard · Reservations · POS", tools: "Figma" },
    hero: {
      ...HERO,
      items: [
        { id: "chatgrow-dashboard", x: 89.6, y: 115.6, w: 538.8 },
        { id: "chatgrow-reservations", x: 652.4, y: 164.5, w: 378 },
      ],
    },
    heroCaption: "FIG. 01 · CHATGROW — THE VOYAGE IN FULL",
    card: {
      ...CARD,
      items: [
        { id: "chatgrow-reservations", x: 236, y: 26, w: 207.9 },
        { id: "chatgrow-dashboard", x: 30, y: 76, w: 278.38 },
      ],
    },
    problem:
      "Hotel teams move between separate tools for reservations, the front desk and restaurant orders. Information goes stale and staff lose time.",
    goal: "One calm dashboard where the front desk, housekeeping and outlets see the same day at a glance.",
    steps: [
      { title: "Listen", text: "Follow a hotel day from check-in to checkout." },
      { title: "Map", text: "Chart the flows between front desk, rooms and outlets." },
      { title: "Design", text: "Dashboard, reservations and point-of-sale screens." },
      { title: "Hand off", text: "States, specs and components ready to build." },
    ],
    screenWidth: 548,
    screens: [
      { caption: "FIG. 1 · DASHBOARD", item: { id: "chatgrow-dashboard", x: 30, y: 81.1, w: 488 } },
      { caption: "FIG. 2 · RESERVATIONS", item: { id: "chatgrow-reservations", x: 30, y: 80.89, w: 488 } },
    ],
    treasure: "A connected product for the whole hotel: dashboard, reservations and orders designed as one system.",
  },
  {
    slug: "smartsmb",
    number: "02",
    title: "SmartSMB Advisory",
    short: "SmartSMB",
    tagline: "A full identity for an advisory firm.",
    category: "BRAND IDENTITY · WEBSITE",
    kind: "client",
    description: "The whole brand identity and the website design: logo, colour and type, carried through to the web.",
    cover: mockups["smartsmb-logo-page"].src,
    eyebrow: "CASE STUDY 02 · BRAND IDENTITY · WEBSITE",
    meta: {
      role: "Brand and web designer",
      platform: "Identity + website",
      deliverables: "Logo · Colour · Type · Website",
      tools: "Figma",
    },
    hero: {
      ...HERO,
      items: [
        { id: "smartsmb-logo-page", x: 153.1, y: 108.4, w: 457.6 },
        { id: "smartsmb-colour-palette", x: 634.7, y: 155.7, w: 332.2 },
      ],
    },
    heroCaption: "FIG. 02 · SMARTSMB ADVISORY — THE VOYAGE IN FULL",
    card: {
      ...CARD,
      items: [
        { id: "smartsmb-logo-page", x: 28, y: 40, w: 232.96 },
        { id: "smartsmb-colour-palette", x: 296, y: 118, w: 151 },
      ],
    },
    problem:
      "An advisory firm needed to look as trustworthy as the advice it gives, across print, screen and web.",
    goal: "A confident identity that carries from the logo to every page of the website.",
    steps: [
      { title: "Listen", text: "Learn the firm, its clients and its tone of voice." },
      { title: "Shape", text: "Explore marks, colour and type until they felt right." },
      { title: "Build", text: "Apply the identity to the website design." },
      { title: "Hand off", text: "Brand guide and web designs ready for development." },
    ],
    screenWidth: 548,
    screens: [
      { caption: "FIG. 1 · LOGO PAGE", item: { id: "smartsmb-logo-page", x: 30, y: 47, w: 488 } },
      { caption: "FIG. 2 · COLOUR PALETTE", item: { id: "smartsmb-colour-palette", x: 30, y: 47.4, w: 488 } },
    ],
    treasure: "One identity, from logo to website, with a guide that keeps it consistent as the firm grows.",
  },
  {
    slug: "haven-estates",
    number: "03",
    title: "Haven Estates",
    short: "Haven",
    tagline: "A property platform for buyers and agents.",
    category: "REAL ESTATE · WEB + ADMIN DESIGN",
    kind: "client",
    description:
      "A public property site and an admin dashboard for listings, enquiries and viewings, with a phone view for listing details.",
    cover: mockups["haven-website"].src,
    eyebrow: "CASE STUDY 03 · REAL ESTATE · WEB + ADMIN",
    meta: {
      role: "Product designer",
      platform: "Website + admin",
      deliverables: "Public site · Admin · Listing view",
      tools: "Figma",
    },
    hero: {
      ...HERO,
      items: [
        { id: "haven-website", x: 37.25, y: 153.65, w: 414.2 },
        { id: "haven-admin", x: 475.45, y: 156.7, w: 404.1 },
        { id: "haven-listing", x: 903.55, y: 85.4, w: 179.2 },
      ],
    },
    heroCaption: "FIG. 03 · HAVEN ESTATES — THE VOYAGE IN FULL",
    card: {
      ...CARD,
      items: [
        { id: "haven-website", x: 22, y: 44, w: 261.6 },
        { id: "haven-admin", x: 150, y: 116, w: 224.5 },
        { id: "haven-listing", x: 392, y: 40, w: 79.36 },
      ],
    },
    problem:
      "Buyers want honest, verified listings. Agents need one place to manage listings, enquiries and viewings.",
    goal: "A public property site and an admin dashboard that share one calm, trustworthy look.",
    steps: [
      { title: "Listen", text: "Understand how buyers search and how agents work." },
      { title: "Map", text: "Connect listing, enquiry and viewing flows." },
      { title: "Design", text: "Public site, admin dashboard and phone listing." },
      { title: "Hand off", text: "Components and states ready to build." },
    ],
    screenWidth: 357.33,
    screens: [
      { caption: "FIG. 1 · PUBLIC WEBSITE", item: { id: "haven-website", x: 30, y: 139.3, w: 297.33 } },
      { caption: "FIG. 2 · ADMIN DASHBOARD", item: { id: "haven-admin", x: 30, y: 139.28, w: 297.33 } },
      { caption: "FIG. 3 · LISTING ON PHONE", item: { id: "haven-listing", x: 91.18, y: 40, w: 174.96 } },
    ],
    treasure:
      "A property platform designed end to end: the site people browse and the tools agents run it with.",
  },
  {
    slug: "ideasha",
    number: "04",
    title: "Ideasha",
    short: "Ideasha",
    tagline: "A place to share what you are thinking.",
    category: "MOBILE APP · COMMUNITY",
    kind: "side",
    description: "A social app for sharing ideas.",
    cover: mockups["ideasha-explore"].src,
    eyebrow: "CASE STUDY 04 · MOBILE APP · COMMUNITY",
    meta: { role: "Product designer", platform: "Mobile app", deliverables: "Feed · Explore · Remix", tools: "Figma" },
    hero: {
      ...HERO,
      items: [
        { id: "ideasha-feed", x: 217.5, y: 68.1, w: 195 },
        { id: "ideasha-explore", x: 436.5, y: 12.2, w: 247 },
        { id: "ideasha-remix", x: 707.5, y: 68.1, w: 195 },
      ],
    },
    heroCaption: "FIG. 04 · IDEASHA — THE VOYAGE IN FULL",
    card: {
      ...CARD,
      items: [
        { id: "ideasha-feed", x: 100, y: 86, w: 75 },
        { id: "ideasha-explore", x: 190, y: 24, w: 98.8 },
        { id: "ideasha-remix", x: 306, y: 86, w: 75 },
      ],
    },
    problem: "Ideas get lost in busy feeds before anyone can build on them.",
    goal: "A social app where sharing an idea is easy and building on someone else’s is encouraged.",
    steps: [
      { title: "Listen", text: "Learn how people share and build on ideas." },
      { title: "Map", text: "Feed, explore and remix flows." },
      { title: "Design", text: "Feed, explore and remix settings." },
      { title: "Hand off", text: "Screens and states ready for development." },
    ],
    screenWidth: 357.33,
    screens: [
      { caption: "FIG. 1 · FEED", item: { id: "ideasha-feed", x: 91.24, y: 40, w: 174.85 } },
      { caption: "FIG. 2 · EXPLORE", item: { id: "ideasha-explore", x: 91.05, y: 40, w: 175.24 } },
      { caption: "FIG. 3 · REMIX SETTINGS", item: { id: "ideasha-remix", x: 91.24, y: 40, w: 174.85 } },
    ],
    treasure: "A community app built around sharing ideas, with remixing at its heart.",
  },
  {
    slug: "event",
    number: "05",
    title: "Event",
    short: "Event",
    tagline: "Find what is happening around you, or host your own.",
    category: "MOBILE APP · MAP SEARCH",
    kind: "side",
    description:
      "An app for discovering events happening near you on a live map, and for placing your own so the people nearby can find them.",
    cover: mockups["event-ai-insight"].src,
    eyebrow: "CASE STUDY 05 · MOBILE APP · MAP SEARCH",
    meta: { role: "Product designer", platform: "Mobile app", deliverables: "Discovery · Map search · Chat", tools: "Figma" },
    hero: {
      ...HERO,
      items: [
        { id: "event-home", x: 217.5, y: 68.1, w: 195 },
        { id: "event-ai-insight", x: 436.5, y: 12.2, w: 247 },
        { id: "event-chat", x: 707.5, y: 68.1, w: 195 },
      ],
    },
    heroCaption: "FIG. 05 · EVENT — THE VOYAGE IN FULL",
    card: {
      ...CARD,
      items: [
        { id: "event-home", x: 100, y: 86, w: 75 },
        { id: "event-ai-insight", x: 190, y: 24, w: 98.8 },
        { id: "event-chat", x: 306, y: 86, w: 75 },
      ],
    },
    problem: "Good events are hard to find, and hosts struggle to reach the people nearby.",
    goal: "An app that shows what is happening around you on a live map, and lets anyone host their own.",
    steps: [
      { title: "Listen", text: "Learn how people find things to do." },
      { title: "Map", text: "Discovery, hosting and chat flows." },
      { title: "Design", text: "Home, AI insight and chat screens." },
      { title: "Hand off", text: "Screens and states ready for development." },
    ],
    screenWidth: 357.33,
    screens: [
      { caption: "FIG. 1 · HOME", item: { id: "event-home", x: 91.24, y: 40, w: 174.85 } },
      { caption: "FIG. 2 · AI INSIGHT", item: { id: "event-ai-insight", x: 91.05, y: 40, w: 175.24 } },
      { caption: "FIG. 3 · CHAT", item: { id: "event-chat", x: 91.24, y: 40, w: 174.85 } },
    ],
    treasure: "A mobile app that connects people with events near them, and hosts with their audience.",
  },
  {
    slug: "eco-garden",
    number: "06",
    title: "Eco Garden",
    short: "Eco Garden",
    tagline: "Fresh from the farm, sent to the people you love.",
    category: "MOBILE APP · WEBSITE · DESIGNS ONLY",
    kind: "side",
    description:
      "An eco-friendly app and website for ordering fresh vegetables and fruit straight from the farm, with a chatbot to help you decide.",
    cover: mockups["eco-website"].src,
    eyebrow: "CASE STUDY 06 · MOBILE APP · WEBSITE",
    meta: {
      role: "Product designer",
      platform: "Mobile app + website",
      deliverables: "App screens · Website · Chatbot",
      tools: "Figma",
    },
    hero: {
      ...HERO,
      items: [
        { id: "eco-website", x: 33.2, y: 147, w: 436 },
        { id: "eco-welcome", x: 493.2, y: 99.3, w: 166.4 },
        { id: "eco-home", x: 683.6, y: 49, w: 212.8 },
        { id: "eco-category", x: 920.4, y: 99.3, w: 166.4 },
      ],
    },
    heroCaption: "FIG. 06 · ECO GARDEN — THE VOYAGE IN FULL",
    card: {
      ...CARD,
      items: [
        { id: "eco-website", x: 18, y: 42, w: 244.16 },
        { id: "eco-welcome", x: 262, y: 100, w: 70.4 },
        { id: "eco-home", x: 330, y: 30, w: 94.24 },
        { id: "eco-category", x: 412, y: 104, w: 70.4 },
      ],
    },
    problem:
      "Ordering fresh produce online is slow and impersonal, and shoppers struggle to decide what to buy.",
    goal: "A friendly app and website for ordering farm-fresh vegetables and fruit, with a chatbot to help decide.",
    steps: [
      { title: "Listen", text: "Understand how people shop for fresh food." },
      { title: "Map", text: "Browse, basket and checkout flows." },
      { title: "Design", text: "App, website and a helpful chatbot." },
      { title: "Hand off", text: "Designs only: ready for a developer." },
    ],
    screenWidth: 262,
    screens: [
      { caption: "FIG. 1 · WEBSITE", item: { id: "eco-website", x: 30, y: 168.38, w: 202 } },
      { caption: "FIG. 2 · WELCOME", item: { id: "eco-welcome", x: 43.52, y: 40, w: 174.96 } },
      { caption: "FIG. 3 · HOME", item: { id: "eco-home", x: 43.48, y: 40, w: 175.03 } },
      { caption: "FIG. 4 · CATEGORY", item: { id: "eco-category", x: 43.52, y: 40, w: 174.96 } },
    ],
    treasure: "A complete set of designs for the app and the website, ready to be built.",
  },
];

export function getProject(slug: string): Project | undefined {
  return allProjects.find((p) => p.slug === slug);
}

/** The case study after this one (wraps from 06 back to 01). */
export function getNextProject(slug: string): Project {
  const i = allProjects.findIndex((p) => p.slug === slug);
  return allProjects[(i + 1) % allProjects.length];
}

/** All treasure page copy (230:4670). */
export const treasureIndex = {
  log: "LOG 02 · THE HOARD",
  title: "All treasure",
  subtitle: "Client work, brand identity and product design.",
  groups: [
    {
      kind: "client" as const,
      eyebrow: "SHIPPED WITH CLIENTS",
      title: "Client voyages",
      subtitle: "Work I designed with the people who hired me.",
    },
    {
      kind: "side" as const,
      eyebrow: "BUILT FOR LOVE",
      title: "Side voyages",
      subtitle: "Concepts and apps I designed to learn, explore and show what I can do.",
    },
  ],
  cta: "View case study →",
  back: { label: "← Back to the chest", href: "/#treasure" },
};

/** In-page section pills on every case study. */
export const caseSections = [
  { id: "problem", number: "01", label: "The problem" },
  { id: "goal", number: "02", label: "The goal" },
  { id: "voyage", number: "03", label: "The voyage" },
  { id: "screens", number: "04", label: "The screens" },
  { id: "treasure", number: "05", label: "The treasure" },
] as const;
