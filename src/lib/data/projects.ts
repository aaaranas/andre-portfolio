export type ProjectCategory = "Product" | "Civic Tech" | "Client";

export type Project = {
  id: string;
  name: string;
  repo: string;
  category: ProjectCategory;
  tagline: string;
  description: string;
  metrics: string[];
  stack: string[];
  role: string;
  highlight: string;
  github: string;
  live: string;
};

/**
 * Every entry below maps 1:1 to a public repository, on github.com/aaaranas
 * unless it was a team build.
 * Stacks are read off each repo's package.json / pubspec.yaml, not from memory.
 */
export const projects: Project[] = [
  {
    id: "pitik",
    name: "Pitik",
    repo: "aaaranas/pitik",
    category: "Product",
    tagline: "A digital camera that lives in the browser — 37 looks, nothing uploaded",
    description:
      "A nostalgic digital camera and photobooth PWA built to be opened during a moment rather than after it: you name the moment, shoot a roll into it, and the frames stay on your device. The filter engine treats looks as data — a preset is a plain object, so adding one never touches a component — and every one of the 37 presets is covered by a test proving it is visibly distinct from Natural. IndexedDB owns every photo; Supabase only mirrors, and only if you sign in. Camera capability (torch, zoom, manual focus) is feature-detected per device instead of assumed, so a control that cannot work is never shown.",
    metrics: [
      "37 filter presets, each test-verified distinct",
      "100% on-device storage — IndexedDB is the source of truth",
      "Vitest unit suite + Playwright E2E against real capture",
    ],
    stack: [
      "Next.js",
      "TypeScript",
      "Tailwind CSS 4",
      "IndexedDB",
      "Canvas API",
      "Supabase",
      "PWA",
      "Vitest",
      "Playwright",
    ],
    role: "Solo Dev",
    highlight: "Local-first PWA",
    github: "https://github.com/aaaranas/pitik",
    live: "https://pitik-ta.vercel.app",
  },
  {
    id: "frag-avenue",
    name: "Frag Avenue",
    repo: "aaaranas/frag-avenue",
    category: "Product",
    tagline: "A wear log for fragrance people — what you wore, how long it lasted, who noticed",
    description:
      "Collect, wear, check in, share, learn. You log what you spray each day with the weather attached, check in at two, four and eight hours on how it is holding up, and share it with the people who follow you. Streaks, most-worn scents and untouched bottles add up from there. It installs like an app, and it is one modular Next.js codebase on Prisma and Postgres: no Redis, no microservices, none needed.",
    metrics: [
      "Check-ins at 2, 4 and 8 hours after every wear",
      "Feed, clubs and challenges, with per-wear privacy",
      "CI: typecheck / lint / unit / E2E with a Postgres service container",
    ],
    stack: [
      "Next.js 15",
      "React 19",
      "TypeScript",
      "PostgreSQL 16",
      "Prisma 6",
      "Auth.js v5",
      "Zod",
      "Tailwind CSS 4",
      "Vitest",
      "Playwright",
    ],
    role: "Solo Dev",
    highlight: "Social PWA",
    github: "https://github.com/aaaranas/frag-avenue",
    live: "https://frag-avenue.vercel.app",
  },
  {
    id: "komyut-ta-bai",
    name: "Komyut ta Bai",
    repo: "aaaranas/komyut-ta-bai",
    category: "Civic Tech",
    tagline: "A Metro Cebu commute planner that listens to commuters",
    description:
      "Trip planning for Metro Cebu's jeepneys and buses that takes the road as it is today. Commuters report delays, flooding, full vehicles and road problems; a report counts only once enough independent evidence agrees, and then it changes routes in proportion to its confidence. It is the software for a UP Cebu thesis on participatory sensing. It plans trips on Cebu BRT and MyBus today, and jeepney routes are still to be added.",
    metrics: [
      "Reports verified by independent evidence, not one tap",
      "Time-dependent Dijkstra over live conditions",
      "Raw location never leaves the phone",
    ],
    stack: [
      "Next.js 16",
      "TypeScript",
      "Tailwind CSS 4",
      "MapLibre GL",
      "OpenStreetMap",
      "PostgreSQL",
      "Prisma",
      "Auth.js",
      "Serwist",
    ],
    role: "Solo Dev",
    highlight: "Thesis · In pilot",
    github: "https://github.com/aaaranas/komyut-ta-bai",
    live: "https://komyut-ta-bai-cebu.vercel.app",
  },
  {
    id: "irregskolar",
    name: "IrregSkolar",
    repo: "aaaranas/irregskolar",
    category: "Product",
    tagline: "Tap what you've passed, see exactly what you can enroll in next",
    description:
      "Being an irregular student means hand-juggling prerequisites. IrregSkolar puts the whole curriculum on one sheet: mark what you have passed and it works out what you can take next, ranked by how many other subjects each one holds up. Then it plans the terms you have left, shows what would move if you failed something, and works out your GWA. There is no account to make, and what you enter stays in your browser. It comes with UP Cebu's BS Computer Science curriculum, and other programs can be imported from a study-plan PDF. It installs like an app and works offline.",
    metrics: [
      "Next subjects ranked by how many others they unlock",
      "No account: marks and grades stay in your browser",
      "Term-by-term plan, with a \"what if I fail?\" check",
    ],
    stack: [
      "React 18",
      "Vite",
      "Tailwind CSS",
      "localStorage",
      "React Flow",
      "pdf.js",
      "PWA",
    ],
    role: "Solo Dev",
    highlight: "Student tool",
    github: "https://github.com/aaaranas/irregskolar",
    live: "https://irregskolar.vercel.app",
  },
  {
    id: "iskoarena",
    name: "IskoArena",
    repo: "irregulars2027/iskoarena",
    category: "Civic Tech",
    tagline: "Live scores and season standings for UP Cebu's intramurals",
    description:
      "The live hub for IskoLaro 2026, UP Cebu's five-day intramurals, built by a team of five. Admins run matches and enter scores; everyone else follows along from the landing page. Nobody types in a standings table: colleges are ranked by win percentage in every event straight from finished matches, and season points follow from that, so the leaderboard and the front page can never disagree. I owned the media page, a social feed where admins post photos and reels and everyone can like and comment in real time, and worked on the leaderboard, the player profiles and match management.",
    metrics: [
      "24 sports, 4 colleges, 230+ student-athletes",
      "Standings computed from results, never typed in",
      "My part: the media feed, with real-time likes and comments",
    ],
    stack: [
      "Next.js 16",
      "TypeScript",
      "tRPC",
      "Supabase",
      "React Query",
      "Tailwind CSS",
      "Radix UI",
      "Zod",
    ],
    role: "Full Stack, team of 5",
    highlight: "Realtime · team build",
    github: "https://github.com/irregulars2027/iskoarena",
    live: "https://iskoarena-upc.vercel.app",
  },
  {
    id: "san-bidet-cebu",
    name: "San Bidet Cebu",
    repo: "aaaranas/san-bidet-cebu",
    category: "Civic Tech",
    tagline: "Find a toilet with a bidet in Cebu, mapped by the people who use them",
    description:
      "A community map of toilets with a bidet in Cebu. Anyone can browse it, filter by open now, free or step-free, and get directions to the nearest one. Signed-in users add bidets and rate them on cleanliness, water pressure, ease of access and privacy, and nothing goes live until a moderator approves it, which is what keeps the map trustworthy. It covers the three fixtures you meet here: spray hose, bidet seat and tabo.",
    metrics: [
      "4-axis community rating system",
      "Pending-to-approved moderation workflow",
      "One Flutter codebase: web app and Android",
    ],
    stack: [
      "Flutter",
      "Dart",
      "Supabase",
      "PostgreSQL",
      "PostGIS",
      "flutter_map",
      "go_router",
    ],
    role: "Sole Full Stack",
    highlight: "Flutter · web + Android",
    github: "https://github.com/aaaranas/san-bidet-cebu",
    live: "https://san-bidet-cebu.vercel.app",
  },
];
