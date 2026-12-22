/** Site-wide copy and links. Edit here, not in components. */

export const EMAIL = "naimatmikhail@gmail.com";

export const site = {
  name: "Naimat",
  role: "Product designer",
  location: "Abuja, Nigeria",
  tagline: "Product designer in Abuja. Honest feedback, clear decisions, no filler.",
  year: 2026,
};

export type Social = {
  key: "dribbble" | "instagram" | "x" | "linkedin" | "mail";
  label: string;
  /** Empty href hides the icon. "mail" opens the contact dialog instead. */
  href: string;
};

export const socials: Social[] = [
  { key: "dribbble", label: "Dribbble", href: "https://dribbble.com/naimat-yunusa" },
  { key: "instagram", label: "Instagram", href: "https://www.instagram.com/n___aimat" },
  { key: "x", label: "X", href: "https://x.com/Naima538927" },
  // TODO: add the LinkedIn profile URL to show this icon.
  { key: "linkedin", label: "LinkedIn", href: "" },
  { key: "mail", label: "Send a message", href: "#contact" },
];

export type NavItem = {
  numeral: string;
  label: string;
  hint: string;
  href: string;
};

/** The Log Pose menu + footer map share this list. */
export const navItems: NavItem[] = [
  { numeral: "I", label: "Home", hint: "The cover and the first island", href: "/" },
  { numeral: "II", label: "Ports of call", hint: "My projects", href: "/treasure" },
  { numeral: "III", label: "Word from the crew", hint: "What teams say", href: "/#crew" },
  { numeral: "IV", label: "My sailing code", hint: "How I work", href: "/#code" },
  { numeral: "V", label: "The Playdeck", hint: "Colour Clash and more", href: "/playdeck" },
  { numeral: "VI", label: "Voyages", hint: "Where I have worked", href: "/cv" },
  { numeral: "VII", label: "Send a message", hint: "Got a big idea?", href: "#contact" },
];
