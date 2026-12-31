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
| Animation | One scroll value and CSS transforms · Canvas |
| Back end | Route handlers (`/api/shift`, `/api/contact`), Resend for email |
| Analytics | Vercel Analytics |
| Hosting | Vercel |

## The ride

The homepage is one long illustrated road across Cebu. Scrolling drives a jeepney along it, from morning at the first
stop, through the night, to sunrise at the last. Every project is a billboard, wall or scoreboard on the way, and each has a job to do:

| Stop | The job | How the server judges it |
|---|---|---|
| Pitik | Photograph the jeepney in the look they describe | Look and framing. The photo stays in the browser; two numbers are sent |
| Frag Avenue | Set five weights so their bottle wins | Your lead against the best of all 3,125 settings |
| Komyut ta Bai | Build the fastest trip around a closed road | Dijkstra |
| IrregSkolar | Plan the fewest semesters to the thesis | Prerequisite checks, then breadth-first search over bitmasks |
| IskoArena | Call four finals so their college wins the season | IskoArena's own standings rule |
| San Bidet Cebu | Wash the wall clean, then moderate the reports under it | Bounds, ratings and haversine distance to approved pins |

A finished job pays up to ₱20. "See how it was judged" shows what was sent and each step the judge took. The jobs use
sample data and say so. After San Bidet Cebu the road passes the data work, experience, papers and the contact form.

### The shift

The game's back end is in [`src/lib/shift`](src/lib/shift), without a database:

- **Jobs** ([`jobs.ts`](src/lib/shift/jobs.ts)) are dealt from the date in Cebu, so everyone gets the same six each day. Only solvable puzzles are dealt.
- **`GET /api/shift`** returns today's jobs. **`POST /api/shift/<stop>`** takes `{ day, answer, pass? }`, checks the answer's shape and works it out again ([`judge.ts`](src/lib/shift/judge.ts)).
- **The pass** ([`pass.ts`](src/lib/shift/pass.ts)) is the whole shift in one HMAC-signed string. It is also the address of a shareable page at `/shift/<pass>`, with its own preview image. An edited one gets a 404.

`npm test` deals a year of shifts and plays every job. The one-file version has no server, so it judges in the page.

`←` / `→` drive one stop at a time, every stop is a link (`/#komyut-ta-bai`), and clicking the jeepney honks.
On phones the road runs above the words and each job opens in a sheet. Very short windows and `prefers-reduced-motion` get
the same stops as an ordinary vertical page. The thresholds live in [`src/lib/ride.ts`](src/lib/ride.ts), along with the route itself.

### The drawing

The road is drawn by code: [`art/world.cjs`](art/world.cjs) cuts every shape from eight flat inks and grains it, and
`npm run art` renders it to the pictures in `src/art` (`npm run art near` does only the ones whose name matches). Cebu's coastline
is © OpenStreetMap contributors. The page moves three layers of those pictures from one scroll value in
[`Ride.tsx`](src/components/ride/Ride.tsx), and [`world.ts`](src/components/ride/world.ts) says where each sign stands. All the type is Overpass, which comes from highway signs.

To add a project, put it in `src/lib/data/projects.ts`, draw it a place in `art/world.cjs` and give that to `SIGNS`, add its id to
`STOPS` and `PLAYABLE`, a job to `jobs.ts` and `judge.ts`, its board to `games/`, and its page to `src/lib/data/writeups.ts`.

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

[`one-file/andre.jpg`](one-file/andre.jpg) is this whole portfolio in a single 2.8 MB file. The extension decides what it is:

| Rename it to | What opens |
|---|---|
| `andre.jpg` | A picture of the jeepney leaving at sunrise |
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
npm test             # the shift: puzzles, judging and signatures
```

Optional environment variables — see [`.env.example`](.env.example):

| Variable | Needed for |
|---|---|
| `RESEND_API_KEY` | Delivering contact-form messages |
| `SHIFT_SECRET` | Signing shared days with a key of their own. Without it the key is derived from `RESEND_API_KEY`, and without either, links last until the next deploy |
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
