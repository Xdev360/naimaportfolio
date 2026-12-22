import type { Metadata, Viewport } from "next";
import { EB_Garamond, Special_Elite } from "next/font/google";
import { ThemeProvider } from "@/components/site/ThemeProvider";
import SeaTrain from "@/components/site/SeaTrain";
import Poneglyph from "@/components/site/Poneglyph";
import "./globals.css";

const garamond = EB_Garamond({
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  variable: "--font-garamond",
  display: "swap",
});

const specialElite = Special_Elite({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-special-elite",
  display: "swap",
});

// Vercel sets VERCEL_PROJECT_PRODUCTION_URL; NEXT_PUBLIC_SITE_URL overrides it for a custom domain.
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Naimat — A product designer's voyage",
  description:
    "Naimat is a product designer in Abuja helping startups and businesses turn ideas into products people actually use, through product strategy, UI/UX design and brand identity.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8fcfe" },
    { media: "(prefers-color-scheme: dark)", color: "#17162f" },
  ],
};

// Runs before paint so there is no flash of the wrong island: the visitor's own choice, else the system preference.
const themeScript = `
(function () {
  try {
    var stored = localStorage.getItem("theme");
    var dark = stored ? stored === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    document.documentElement.classList.toggle("dark", dark);
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${garamond.variable} ${specialElite.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <ThemeProvider>
          {children}
          <SeaTrain />
          <Poneglyph />
        </ThemeProvider>
      </body>
    </html>
  );
}
