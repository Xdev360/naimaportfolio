import type { Config } from "tailwindcss";

/**
 * Design tokens come from the Figma file "My Portfolio" (Vintage Portfolio page).
 * Every colour is a CSS variable so one class works in both themes:
 *   Skypiea (light)  → :root
 *   Thriller Bark (dark) → html.dark
 * Values live in app/globals.css.
 */
const v = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: v("ink"), // headings + primary text  (#17324a / #f4efde)
        muted: v("muted"), // body copy               (#46657b / #b6b1d4)
        gold: v("gold"), // eyebrows, accents        (#b8791a / #f2b84b)
        surface: v("surface"), // cards, footer        (#f8fcfe / #17162f)
        deep: v("deep"), // darkest backdrop         (#eaf4f8 / #0c0b1e)
        link: v("link"), // inline links             (#3f8fb0 / #a99bff)
        "btn-bg": v("btn-bg"), // primary button      (#17324a / #f2b84b)
        "btn-fg": v("btn-fg"), // primary button text (#f8fcfe / #1a1530)
        parchment: "#f3e6c4",
        "parchment-ink": "#3b2a14",
        wax: "#a8322a",
      },
      // Text needs more contrast than lines and fills do, so text-gold / text-link have their own values.
      textColor: { gold: v("gold-text"), link: v("link-text") },
      fontFamily: {
        serif: ["var(--font-garamond)", "Georgia", "serif"],
        mono: ["var(--font-special-elite)", "Courier New", "monospace"],
      },
      maxWidth: {
        page: "1440px",
        content: "1280px",
      },
      keyframes: {
        bob: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        sway: {
          "0%, 100%": { transform: "rotate(14deg)" },
          "50%": { transform: "rotate(6deg)" },
        },
        "spin-slow": {
          to: { transform: "rotate(360deg)" },
        },
        marquee: {
          to: { transform: "translateX(-50%)" },
        },
      },
      animation: {
        bob: "bob 4s ease-in-out infinite",
        "bob-slow": "bob 6s ease-in-out infinite",
        sway: "sway 3.5s ease-in-out infinite",
        "spin-slow": "spin-slow 120s linear infinite",
        marquee: "marquee 40s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
