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

## The ride

The homepage is a jeepney trip across Cebu. Scrolling drives; the route runs from dawn at the first stop to
night at the last, and every project is a roadside billboard with a playable miniature of what it does:

| Stop | What you can do there |
|---|---|
| Pitik | Photograph a live scene through per-pixel lookup-table looks |
| Frag Avenue | Re-weight five scores and watch the ranking explain itself |
| Komyut ta Bai | Plan a trip with Dijkstra on a map of the province |
| IrregSkolar | Pass subjects and see what each one unlocks |
| San Bidet Cebu | Hose down a wall |

Playing a demo boards its passenger. The demos use sample data and say so on the board.

`←` / `→` drive one stop at a time, every stop is a link (`/#komyut-ta-bai`), and clicking the jeepney honks.
Small windows, phones and `prefers-reduced-motion` get the same stops as an ordinary vertical page; the
threshold lives in [`src/lib/ride.ts`](src/lib/ride.ts), along with the route itself.

The road is a WebGL shader ([`Road.tsx`](src/components/ride/Road.tsx)) lit by the time of day, with a flat CSS road where
there is no graphics hardware.

Everything in [`src/components/ride`](src/components/ride) is driven by one sprung scroll value in `Ride.tsx`.
To add a project, put it in `src/lib/data/projects.ts`, add its id to `STOPS` and `PLAYABLE`, and a demo to `DEMOS`.

The other boards cover data and automation work, experience, education and certifications, and contact.

## Content

All copy lives in [`src/lib/data`](src/lib/data), one file per subject. [`src/lib/boards.ts`](src/lib/boards.ts)
shapes it for the information boards. A project with an empty `live` shows only its source link.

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
