# Andre Milan Arañas — Personal Portfolio

Personal portfolio for Andre Milan A. Arañas — software engineer, data analyst, and AI automation
engineer from Cebu City, Philippines. Live at
[andre-milan-aranas.vercel.app](https://andre-milan-aranas.vercel.app/).

## Stack

| Layer | Tech |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript 5 |
| UI | React 19 |
| Styling | Tailwind CSS v4 + CSS custom properties |
| Animation | Motion (formerly Framer Motion) · hand-drawn SVG · Canvas |
| Email | Resend (`/api/contact`) |
| Analytics | Vercel Analytics |
| Hosting | Vercel |

## The ride (`/`)

The homepage is a jeepney trip across Cebu. Scrolling drives; the route runs from dawn at the first stop to
night at the last, and every project is a roadside billboard with a playable miniature of what it does:

| Stop | What you can do there |
|---|---|
| Pitik | Photograph a live scene through per-pixel lookup-table looks |
| Frag Avenue | Re-weight five scores and watch the ranking explain itself |
| Komyut ta Bai | Plan a trip with Dijkstra on a map of the province |
| IrregSkolar | Pass subjects and see what each one unlocks |
| San Bidet Cebu | Hose down a wall |
| DugOS | Type, and see your scan codes land in the ring buffer |

Playing a demo boards its passenger. The demos use sample data and say so on the board.

`←` / `→` drive one stop at a time, every stop is a link (`/#komyut-ta-bai`), and clicking the jeepney honks.
Small windows, phones and `prefers-reduced-motion` get the same stops as an ordinary vertical page; the
threshold lives in [`src/lib/ride.ts`](src/lib/ride.ts), along with the route itself.

Everything in [`src/components/ride`](src/components/ride) is driven by one sprung scroll value in `Ride.tsx`.
Copy comes from `src/lib/data/*`, the same files AMA-OS reads. A new project appears in AMA-OS straight away;
to give it a billboard, add its id to `STOPS` and `PLAYABLE`, and a demo to `DEMOS`.

## AMA-OS (`/os`)

The previous homepage, kept whole: a desktop with every build, notebook, workflow and role. Old links such as
`/#work` and `/#shell` redirect there.

### The shell

Press `/` anywhere in AMA-OS, or `⌘K` / `Ctrl-K`, to open
`ama-shell`, a real terminal that queries this site's data.

```
~/ama $ ls projects          # id, category and name for every project
~/ama $ cat komyut-ta-bai    # metrics, stack, links and the full write-up
~/ama $ stack typescript     # which projects use a given technology
~/ama $ find offline         # search every project field at once
~/ama $ neofetch             # ASCII portrait beside the vitals
~/ama $ goto experience      # scrolls the page and closes
```

Tab completes commands and project ids, `↑`/`↓` walk history, `esc` closes. `help` lists all 22
commands. Every one reads from [`src/lib/data.ts`](src/lib/data.ts) — there are no canned transcripts,
so the shell cannot drift from the rest of the page.

## Sections

- **Hero** — three-track switcher (software engineering / data analysis / AI automation), with headline
  stats derived from the project and experience data rather than hardcoded. The avatar flips to its
  ASCII rendering on hover or tap.
- **Projects** — every public repository on [github.com/aaaranas](https://github.com/aaaranas), filterable
  by category (product · civic tech · client · systems). Each card carries a live-site preview, three
  concrete metrics, the real stack read off that repo's manifest, and an expandable write-up. Projects
  with no deployment (DugOS) render a terminal preview instead.
- **Data Analyst** — spatial and analytical case studies with SQL snippets and charts.
- **AI Automation** — n8n workflow builds with step-by-step breakdowns.
- **Experience** — timeline; roles still running are marked live from an explicit `current` flag.
- **Education**, **Blog**, **Certifications**, **Skills**, **Contact**.

## The ASCII portrait

[`src/lib/ascii.ts`](src/lib/ascii.ts) holds `public/photo.jpg` mapped to characters: luminance onto
the ramp `" .:-=+*#%@"` at 42 columns, inverted so the white studio backdrop falls away and the subject
is what gets drawn. It renders in the hero avatar and in the shell's `neofetch` banner. Regenerate with
the same mapping if the photo changes.

## Content

All site content lives in [`src/lib/data.ts`](src/lib/data.ts) — `personal`, `projects`, `skills`,
`experience`, `education`, `blogPosts`, `dataAnalystProjects`, `automationProjects`, `certifications`.
Editing that one file changes the site; components read from it and never hardcode copy.

Availability messaging (hero status bar and contact blurb) is driven by `personal.availability`.

## Setup

```bash
npm install
npm run dev          # http://localhost:3000
```

Optional environment variables — see [`.env.example`](.env.example):

| Variable | Needed for |
|---|---|
| `RESEND_API_KEY` | Delivering contact-form messages |

## Checks

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## Deploy

Connect the repository to Vercel — `vercel.json` pins the Next.js framework preset, no other config
needed.
