/**
 * The CV page · copy, roles, education and skills.
 * Figma: desktop 278:11794 (light) / 285:12714 (dark), mobile 345:41091 / 345:41218.
 */
import { allProjects } from "./treasure";

/**
 * Downloadable CV. While this is null, "Download CV ↓" prints the page instead
 * (print styles in components/cv/cv.css lay it out as a single-column A4 CV).
 * Drop a file at public/cv.pdf and set this to "/cv.pdf" to link to it instead.
 */
export const CV_PDF_URL: string | null = null;

export type Role = {
  /** "MAR 2026 — PRESENT", "FREELANCE" … */
  period: string;
  title: string;
  company: string;
  /** What was shipped. Empty string renders nothing after the company name. */
  detail: string;
};

export type Education = {
  kind: string;
  title: string;
  place: string;
};

export type CvSection = { id: string; label: string };

export const cvHeader = {
  kicker: "MY CV",
  numeral: "CV",
  name: "Naimat",
  subtitle: "Product designer · Abuja · GMT+1",
  downloadLabel: "Download CV ↓",
  messageLabel: "Send a message",
  status: "OPEN TO NEW ROLES",
  location: "ABUJA, NIGERIA · GMT+1",
};

export const portrait = {
  src: "/figma/cv/portrait-naimat.jpg",
  alt: "Illustrated portrait of Naimat in a white hijab, smiling at a busy outdoor market.",
  caption: "Naimat · Abuja",
};

export const about = [
  "I’m blunt, curious, and a little goofy. I’ll tell you exactly what I think, no filler, then make a joke so it lands softer.",
  "I think in brands, not screens. If an idea has a limit, I’m going to poke at it.",
];

export const roles: Role[] = [
  {
    period: "MAR 2026 — PRESENT",
    title: "Product Designer / Creative Associate",
    company: "STAX Nigeria Limited",
    detail: "KitCheck and StoreBook.",
  },
  {
    period: "FREELANCE",
    title: "Product Designer",
    company: "ChatGrow",
    detail: "hotel management dashboard, reservations and point of sale.",
  },
  {
    period: "AUG 2025 — PRESENT",
    title: "Graphics Designer",
    company: "TENJO Designs",
    detail: "brand and social media design.",
  },
  {
    period: "JUL 2026 — PRESENT",
    title: "Product Designer",
    company: "Wintech Studio",
    // TODO(owner): add what you shipped at Wintech Studio (the design had placeholder copy here).
    detail: "",
  },
];

export const education: Education[] = [
  { kind: "DEGREE", title: "B.Sc. Computer Science", place: "Kwara State University, Malete" },
  { kind: "SIWES", title: "UI/UX Design Intern", place: "NCAIR, NITDA" },
];

export const skills = ["PRODUCT DESIGN", "UI/UX DESIGN", "BRAND IDENTITY", "PROTOTYPING", "FIGMA"];

/** Case studies on /treasure, counted from the treasure data so the stat stays honest. */
export const CASE_STUDY_COUNT = allProjects.length;

export const sections: CvSection[] = [
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "education", label: "Education" },
  { id: "skills", label: "Skills" },
];

const pad = (n: number) => String(n).padStart(2, "0");

/** The "at a glance" strip. Counts come from the data above. */
export const stats = [
  { value: pad(roles.length), label: "ROLES LISTED" },
  { value: pad(CASE_STUDY_COUNT), label: "CASE STUDIES" },
  { value: pad(skills.length), label: "CORE SKILLS" },
  { value: "GMT+1", label: "ABUJA, NIGERIA" },
];

export const hoard = {
  kicker: "THE HOARD",
  title: "See the work behind the CV",
  cta: "All treasure →",
  href: "/treasure",
};
