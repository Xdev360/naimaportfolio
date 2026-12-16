# Naimat — A product designer's voyage

Portfolio built with Next.js 15, React 19, TypeScript and Tailwind CSS from the Figma file **My Portfolio → Vintage Portfolio (centered)**.
Two themes that are two places: **Skypiea** (light, calm skies) and **Thriller Bark** (dark, after dark).

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. Production: `npm run build && npm start`.

## Pages

| Route | What it is |
|---|---|
| `/` | Cover intro (first visit per session) + Home chapters: hero, about, treasure chest, crew, sailing code, playdeck, voyages, contact |
| `/treasure` | All treasure — client and side voyages |
| `/treasure/[slug]` | Case studies: `chatgrow`, `smartsmb`, `haven-estates`, `ideasha`, `event`, `eco-garden` |
| `/playdeck` | Games and experiments |
| `/playdeck/colour-clash` | Colour Clash — a Stroop test with a pirate's attitude |
| `/playdeck/eternal-match` | The Eternal Match — chess against the ghost |
| `/cv` | CV (Download prints a clean A4 version until a PDF is added) |

## Where to edit content

- `lib/site.ts` — name, tagline, social links (add the LinkedIn URL here), menu/footer links
- `data/home.ts` — Home copy, **testimonials** (empty until you add real quotes), sailing code, voyages
- `data/treasure.ts` — every case study
- `data/playdeck.ts`, `data/cv.ts` — Playdeck shelf, CV roles/education/skills, `CV_PDF_URL`

## Structure

- `app/` — routes; `app/api/contact` sends contact-form messages to Telegram/WhatsApp (see `.env.example`)
- `components/site/` — header, footer, Log Pose bottle menu, theme switch cinematics, contact dialog, `ThemeProvider`
- `components/ui/` — buttons, chapter headers, dividers
- `components/home|treasure|playdeck|cv|games/` — page sections
- `public/figma/` — assets exported from Figma, grouped by area
- Theme colours are CSS variables in `app/globals.css`, exposed as Tailwind colours (`ink`, `muted`, `gold`, `surface`, …) in `tailwind.config.ts`

Reduced motion is respected everywhere: the theme cinematic, menu unroll and animations are skipped.
