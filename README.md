# Naimat Yunusa, Portfolio

A portfolio site for product designer Naimat Yunusa, designed and built by [Wintech Studio](https://wintechstudio.com).

**Live:** [naimaportfolio.vercel.app](https://naimaportfolio.vercel.app)

The art direction is a designer's desk: sticky notes, marker highlights and hand-drawn doodles. It gives the site personality while the case studies stay clean and easy to read.

## What's in it

- **Home page.** It has the hero, services, featured projects, a work experience timeline and a contact form.
- **Case study pages** (`/projects/[slug]`). Each project has an overview, process cards (sketch, wireframe and iteration, each with its rationale), annotated screens for mobile and desktop, and impact numbers. All of it is generated from one typed data file, `data/projects.ts`, so adding a project means adding one object.
- **Contact form that reaches her phone.** The `/api/contact` route checks each enquiry and sends it to Telegram and WhatsApp, so no lead sits unread in an inbox.
- **Light and dark themes.** A theme toggle switches between them.
- **Motion.** A small `Reveal` component handles scroll reveals with `IntersectionObserver`, and the sticky notes float gently. All motion turns off under `prefers-reduced-motion`.

## Stack

| | |
| --- | --- |
| Design | Figma |
| Framework | Next.js 15 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS with custom theme tokens (`ink`, `paper`, `pink`, `blue`, `yellow`) |
| Type | DM Sans, plus Caveat for handwritten labels |
| Hosting | Vercel |

## Structure

```
app/
  page.tsx              home
  projects/[slug]/      case study pages
  api/contact/          enquiry route (Telegram + WhatsApp)
components/             sections, sticky notes, doodles, theme toggle
components/case-study/  case study layout, process cards, screen showcase
data/projects.ts        all case study content
lib/notifications.ts    message formatting and delivery
```

## Run it locally

```bash
npm install
npm run dev
```

The contact form needs the Telegram and WhatsApp credentials set as environment variables. Everything else runs without them.

## Credits

Designed and built by [Ibraheem Oladele](https://github.com/Xdev360), Wintech Studio · [xbigbrainnx@gmail.com](mailto:xbigbrainnx@gmail.com)
