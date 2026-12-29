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
night at the last, and every project is a billboard-sized fare ticket with a playable miniature of what it does:

| Stop | What you can do there |
|---|---|
| Pitik | Photograph a live scene through per-pixel lookup-table looks |
| Frag Avenue | Re-weight five scores and watch the ranking explain itself (from an earlier version of the app) |
| Komyut ta Bai | Plan a trip with Dijkstra on a map of the province |
| IrregSkolar | Pass subjects and see what each one unlocks |
| IskoArena | Call intramurals matches and watch the season re-rank |
| San Bidet Cebu | Hose down a wall |

Playing a demo boards its passenger and punches its number out of every ticket. The demos use sample data and say so on the ticket.

`←` / `→` drive one stop at a time, every stop is a link (`/#komyut-ta-bai`), and clicking the jeepney honks.
Small windows, phones and `prefers-reduced-motion` get the same stops as an ordinary vertical page; the
threshold lives in [`src/lib/ride.ts`](src/lib/ride.ts), along with the route itself.

The look is a conductor's ticket pad: bottle-green ink on coloured stock, a second ink slightly off register, and
perforated edges. Shrikhand is the lettering, Familjen Grotesk the text and Sofia Sans Extra Condensed the numbers. The inks
are in [`ride.css`](src/components/ride/ride.css) and the sky's are in [`sky.ts`](src/components/ride/sky.ts).

The road is a WebGL shader ([`Road.tsx`](src/components/ride/Road.tsx)) lit by the time of day and drawn as engraved lines, with a flat CSS road where
there is no graphics hardware.

Everything in [`src/components/ride`](src/components/ride) is driven by one sprung scroll value in `Ride.tsx`.
To add a project, put it in `src/lib/data/projects.ts`, add its id to `STOPS` and `PLAYABLE`, a demo to
`DEMOS`, and its page to `src/lib/data/writeups.ts`.

The other boards cover data and automation work, experience, education and certifications, and contact.

## Content

All copy lives in [`src/lib/data`](src/lib/data), one file per subject. [`src/lib/boards.ts`](src/lib/boards.ts)
shapes it for the information boards. A project with an empty `live` shows only its source link.

### Keeping it current

`npm run projects:changed` lists what each project's repository has gained since the portfolio last described it, clones the
changed ones to a temporary folder and checks every live link. After updating the entries, record that with
`npm run projects:changed -- --mark` (stored in `scripts/checked-commits.json`).

## Search

Each project has its own page at `/projects/<id>`, written in [`writeups.ts`](src/lib/data/writeups.ts), with a 1200x630 screenshot in
`public/projects/<id>.jpg` that doubles as its link preview. `sitemap.xml`, `robots.txt` and the structured data follow from the
same data. `src/app/opengraph-image.jpg` is the homepage's link preview.

## The one-file version

[`one-file/andre.jpg`](one-file/andre.jpg) is this whole portfolio in a single 1.3 MB file. The extension decides what it is:

| Rename it to | What opens |
|---|---|
| `andre.jpg` | A photo of the jeepney, everyone aboard |
| `andre.html` | The full ride, offline |
| `andre.pdf`, `andre.docx` | The résumé, written from `src/lib/data` |
| `andre.zip` | The packed sources |

`python3 andre.jpg` prints the résumé, and `python3 andre.jpg rebuild` rebuilds the file from itself.

```bash
npm run one-file     # needs Python 3; run it after changing the site or its data. Also rewrites public/resume.pdf
```

Swap `one-file/photo.jpg` for any JPEG to change the picture. The packing is done by
[`build.py`](one-file/build.py) from [bryllim/one-file](https://github.com/bryllim/one-file) (MIT), unmodified. LibreOffice
opens the `.docx` as a picture because it looks at the first bytes; unzip and re-zip it to get a plain one.

## Setup

```bash
npm install
npm run dev          # http://localhost:3000
```

Optional environment variables — see [`.env.example`](.env.example):

| Variable | Needed for |
|---|---|
| `RESEND_API_KEY` | Delivering contact-form messages |
| `GOOGLE_SITE_VERIFICATION` | Proving ownership to Google Search Console |

## Checks

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## Deploy

Connect the repository to Vercel — `vercel.json` pins the Next.js framework preset, no other config
needed.
