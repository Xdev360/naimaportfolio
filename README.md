# Naimat Yunusa, Portfolio

A portfolio site for product designer Naimat Yunusa, designed and built by [Wintech Studio](https://wintechstudio.com).

**Live:** [naimatyunusa.xyz](https://naimatyunusa.xyz)

The art direction is *a product designer's voyage*: a vintage nautical world where projects are treasure and pages are islands. The two themes are two places, **Skypiea** (light, calm skies) and **Thriller Bark** (dark, after dark), and switching between them plays a short cinematic: the octopus balloon at night, Brook by day.

## What's in it

| Route | What it is |
| --- | --- |
| `/` | Cover intro (first visit per session, optional ocean sound) and the Home chapters: wanted poster, ledger, about, treasure chest with the Grand Line map, word from the crew, sailing code and crew roles, playdeck with the champion log, voyages, contact |
| `/treasure` | All treasure: client voyages and side voyages |
| `/treasure/[slug]` | Case studies: `mylo`, `chatgrow`, `smartsmb`, `haven-estates`, `ideasha`, `event` |
| `/playdeck` | Games and experiments |
| `/playdeck/colour-clash` | Colour Clash, a Stroop test with a pirate's attitude |
| `/playdeck/eternal-match` | The Eternal Match, chess against the ghost (saved on the visitor's device) |
| `/cv` | CV. "Download CV" prints a clean A4 page until `CV_PDF_URL` points at a PDF |

- **Log Pose menu.** The treasure bottle in the header unrolls a parchment scroll with the site map (day/night is the sun and moon in the header). A first visit follows the system theme; after that the visitor's choice is remembered.
- **Grand Line map.** Inside the open chest: a draggable sea where every case study is an island. The needle points at the next one the visitor has not opened.
- **Champion log.** The latest winner of The Eternal Match. Shared by all visitors once a store is connected (see below); until then it shows "Your record" from the visitor's own device.
- **Sea Train and Poneglyph.** A page transition on the way to `/treasure`, and something hidden for the curious.
- **Contact form that reaches her phone.** On Home every "Hire me" / "Send a message" sails to the snail phone; other pages open it as a dialog. The `/api/contact` route checks each enquiry and sends it to Telegram and WhatsApp.
- **Motion.** All animation, the menu unroll, the sunset and the Sea Train turn off under `prefers-reduced-motion`.

## Stack

| | |
| --- | --- |
| Design | Figma (My Portfolio → Vintage Portfolio) |
| Framework | Next.js 15 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS; theme colours are CSS variables in `app/globals.css` exposed as `ink`, `muted`, `gold`, `surface`, … |
| Type | EB Garamond, plus Special Elite for typewriter labels |
| Games | `chess.js` for chess rules; the ghost's search runs in a Web Worker |
| Hosting | Vercel |

## Where to edit content

- `lib/site.ts`: name, tagline, social links (add the LinkedIn URL to show its icon), menu and footer links
- `data/home.ts`: Home copy, `flagships` and `sideIslands` (which project cards come first; their problem and outcome come from `data/treasure.ts`), `testimonials` (empty until real quotes are added), crew roles, ledger, map islands, voyages
- `data/treasure.ts`: every case study
- `data/playdeck.ts`, `data/cv.ts`: the Playdeck shelf, CV roles, education, skills and `CV_PDF_URL`

## Structure

```
app/                      routes; api/contact = enquiry route, api/champion = shared winner log
components/site/          header, footer, bottle menu, sunset/sunrise, Sea Train, Poneglyph, snail form, ThemeProvider
components/art/           original drawings: Jolly Roger, sun, snail, islands, crew icons
components/ui/            buttons, chapter headers, dividers
components/home|treasure|playdeck|cv|games/   page sections and games
data/                     page content
lib/notifications.ts      message formatting and delivery
public/figma/             assets exported from Figma, grouped by area
```

## Run it locally

```bash
npm install
npm run dev
```

The contact form needs the Telegram and WhatsApp credentials set as environment variables (see `.env.example`). Everything else runs without them.

### Turn on the shared champion log

1. Vercel → the project → **Storage** → create a Redis store (Upstash, free tier) and connect it to the project.
2. Redeploy. Vercel adds `KV_REST_API_URL` and `KV_REST_API_TOKEN` (or the `UPSTASH_REDIS_REST_*` pair); the site picks up either.

Only finished, legal games are logged: the server replays the moves itself. Each visitor can log 5 results per 10 minutes.

## Credits

Designed and built by [Ibraheem Oladele](https://github.com/Xdev360), Wintech Studio · [xbigbrainnx@gmail.com](mailto:xbigbrainnx@gmail.com)
