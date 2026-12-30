/**
 * Today's six jobs. The date is the seed, so everyone who plays on the same
 * day gets the same shift and nothing has to be stored. A puzzle is only
 * dealt if it can be solved and there is a wrong way to do it.
 */
import type { PlayableId } from "@/lib/ride";
import { BOTTLES, CODES, LINKS, START_WEIGHTS, SUBJECTS, rank, standings, type College, type Link, type Result } from "./data";
import { bestSemesters, bestWeights, dijkstra, carelessSemesters, metres, champion } from "./solve";

type Ask = { ask: string; rule: string };
export type Report = { id: number; place: string; at: [lat: number, lon: number]; bidet: boolean; ratings: number[]; nearest: number };
export type Jobs = {
  /** The date in Cebu, as 2026-12-30. */
  day: string;
  pitik: Ask & { look: number };
  "frag-avenue": Ask & { bottle: string };
  "komyut-ta-bai": Ask & { from: string; to: string; closed: [string, string] };
  irregskolar: Ask & { passed: string[]; load: number; late: string };
  iskoarena: Ask & { college: College; played: Result[]; today: { event: string; sides: [College, College] }[] };
  "san-bidet-cebu": Ask & { reports: Report[] };
};
export type Job<K extends PlayableId> = Jobs[K];

/** mulberry32, seeded from the text. */
function dice(seed: string) {
  let h = 1779033703;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 3432918353);
  const next = () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = 0; i < 4; i++) next();
  const pick = <T,>(xs: readonly T[]) => xs[Math.floor(next() * xs.length)];
  const shuffle = <T,>(xs: readonly T[]) => xs.map((x) => [next(), x] as const).sort((a, b) => a[0] - b[0]).map(([, x]) => x);
  return { pick, shuffle };
}
type Dice = ReturnType<typeof dice>;

const LOOK_ASKS: [look: number, ask: string][] = [
  [1, "It's fiesta week! Give me the loudest colours you've got."],
  [2, "Make it look like it fell out of my lola's photo album."],
  [3, "It's noon, but I want it to feel like the last bus home."],
  [4, "This is for the front page. Black and white, please."],
];

/** Bottles that can win, but don't with the sliders where they start. */
const WINNABLE = BOTTLES.filter((b) => b.name !== rank(START_WEIGHTS)[0].name && (bestWeights(b.name).lead ?? 0) >= 2).map((b) => b.name);

/** Every trip of three legs or more whose usual road is shut today, with at least two ways left to go. */
const TRIPS = (() => {
  const places = [...new Set(LINKS.flatMap(([a, b]) => [a, b]))];
  const ways = (from: string, to: string, links: readonly Link[], seen: string[] = [from]): number =>
    from === to ? 1 : links.reduce((n, [a, b]) => {
      const next = a === from ? b : b === from ? a : "";
      return next && !seen.includes(next) ? n + ways(next, to, links, [...seen, next]) : n;
    }, 0);
  const out: { from: string; to: string; closed: Link }[] = [];
  for (const from of places) for (const to of places) {
    if (from === to) continue;
    const usual = dijkstra(from, to).legs;
    for (const closed of LINKS) {
      if (!usual.some((l) => [l.from, l.to].includes(closed[0]) && [l.from, l.to].includes(closed[1]))) continue;
      const open = LINKS.filter((l) => l !== closed);
      if (dijkstra(from, to, open).legs.length >= 3 && ways(from, to, open) >= 2) out.push({ from, to, closed });
    }
  }
  return out;
})();

/** Enrolments where a full load without a plan costs at least one extra semester. */
const ENROLMENTS = (() => {
  const out: { passed: string[]; load: number; late: string }[] = [];
  for (const passed of [[], ["Programming 1"], ["Discrete Math"], ["Programming 1", "Discrete Math"], ["Programming 1", "Programming 2"]])
    for (const load of [2, 3])
      for (const { code: late } of SUBJECTS)
        if (!passed.includes(late) && carelessSemesters(passed, load, late) > bestSemesters(passed, load, late).length) out.push({ passed, load, late });
  return out;
})();

const [BASKETBALL, VOLLEYBALL, MLBB, BADMINTON] = ["Basketball", "Volleyball", "MLBB", "Badminton"];
/** Winner first, colleges by position; the day decides who sits where. */
const SEASON: [string, number, number][] = [
  [BASKETBALL, 0, 2], [BASKETBALL, 1, 3], [BASKETBALL, 0, 3], [BASKETBALL, 1, 2],
  [VOLLEYBALL, 2, 3], [VOLLEYBALL, 2, 0], [VOLLEYBALL, 1, 0], [VOLLEYBALL, 3, 1],
  [MLBB, 3, 0], [MLBB, 3, 1], [MLBB, 0, 2],
  [BADMINTON, 1, 2], [BADMINTON, 0, 3],
];
const FINALS: [string, number, number][] = [[BASKETBALL, 0, 1], [VOLLEYBALL, 2, 1], [MLBB, 3, 2], [BADMINTON, 1, 3]];

function season(d: Dice) {
  for (;;) {
    const c = d.shuffle(CODES);
    const played = SEASON.map(([event, w, l]) => ({ event, won: c[w], lost: c[l] }));
    const finals = FINALS.map(([event, a, b]) => ({ event, sides: [c[a], c[b]] as [College, College] }));
    const wins = new Map<College, number>();
    for (let bits = 0; bits < 16; bits++) {
      const top = champion(standings([...played, ...finals.map(({ event, sides }, i) => {
        const w = (bits >> i) & 1;
        return { event, won: sides[w], lost: sides[1 - w] };
      })]));
      if (top) wins.set(top, (wins.get(top) ?? 0) + 1);
    }
    const hard = CODES.filter((x) => (wins.get(x) ?? 0) >= 1 && wins.get(x)! <= 5);
    if (hard.length) return { college: d.pick(hard), played, today: finals };
  }
}

/** Pins already on the map, invented. New reports are measured against these. */
export const APPROVED: [lat: number, lon: number][] = [[10.3157, 123.8854], [10.1066, 123.6402], [11.0508, 124.0056]];
type Draft = Omit<Report, "id" | "nearest">;
const GOOD: Draft[] = [
  { place: "Carinderia, Carcar", at: [10.108, 123.6431], bidet: true, ratings: [4, 3, 5, 4] },
  { place: "Bus terminal, Bogo", at: [11.0531, 124.0021], bidet: true, ratings: [3, 3, 4, 2] },
  { place: "Café, Moalboal", at: [9.9392, 123.3997], bidet: true, ratings: [5, 5, 4, 5] },
  { place: "Port, Santa Fe", at: [11.1571, 123.8062], bidet: true, ratings: [2, 3, 1, 3] },
  { place: "Library, Lahug", at: [10.3226, 123.8983], bidet: true, ratings: [4, 4, 4, 5] },
];
const BAD: Draft[] = [
  { place: "Pier, Ormoc", at: [11.0044, 124.6075], bidet: true, ratings: [4, 4, 3, 4] },
  { place: "Mall, Davao", at: [7.0983, 125.6315], bidet: true, ratings: [5, 5, 5, 5] },
  { place: "Mall, Cebu City", at: [10.31577, 123.88543], bidet: true, ratings: [4, 5, 4, 4] },
  { place: "Market, Carcar", at: [10.10667, 123.64025], bidet: true, ratings: [3, 4, 3, 3] },
  { place: "Gas station, Danao", at: [10.5202, 124.0271], bidet: false, ratings: [3, 2, 3, 3] },
  { place: "Beach, Oslob", at: [9.5205, 123.4331], bidet: true, ratings: [5, 11, 5, 5] },
  { place: "Gym, Toledo", at: [10.3773, 123.6386], bidet: true, ratings: [0, 0, 4, 4] },
];
const nearest = (at: [number, number]) => Math.round(Math.min(...APPROVED.map((p) => metres(p, at))));

const cache = new Map<string, Jobs>();

export function jobsFor(day: string): Jobs {
  const known = cache.get(day);
  if (known) return known;
  // A separate seed per stop, so changing one puzzle never moves the others.
  const roll = (stop: PlayableId) => dice(`${day} ${stop}`);
  const [look, lookAsk] = roll("pitik").pick(LOOK_ASKS);
  const bottle = roll("frag-avenue").pick(WINNABLE);
  const { from, to, closed } = roll("komyut-ta-bai").pick(TRIPS);
  const enrol = roll("irregskolar").pick(ENROLMENTS);
  const league = season(roll("iskoarena"));
  const b = roll("san-bidet-cebu");
  const goods = b.pick([2, 3, 1]);
  const reports = b.shuffle([...b.shuffle(GOOD).slice(0, goods), ...b.shuffle(BAD).slice(0, 4 - goods)])
    .map((r, i) => ({ ...r, id: i + 1, nearest: nearest(r.at) }));

  const jobs: Jobs = {
    day,
    pitik: { look, ask: lookAsk, rule: "Pick the look they mean, then catch the jeepney dead centre." },
    "frag-avenue": { bottle, ask: `I'm wearing ${bottle} today no matter what your ranking says. Make it win.`, rule: "Move the sliders until it leads. The bigger the lead, the better the fare." },
    "komyut-ta-bai": {
      from, to, closed: [closed[0], closed[1]],
      ask: `${from} to ${to}, as fast as you can. No ${closed[2]} between ${closed[0]} and ${closed[1]} today, though.`,
      rule: "Build the trip leg by leg. The fastest way pays full fare.",
    },
    irregskolar: {
      ...enrol,
      ask: `I'm off track${enrol.passed.length ? "" : " and starting over"}. What's the soonest I can finish my thesis?`,
      rule: `Up to ${enrol.load} subjects a semester. ${enrol.late} is only offered every second semester.`,
    },
    iskoarena: {
      ...league,
      ask: `Four finals left today. What has to happen for ${league.college} to win the season?`,
      rule: "Tap a winner in each final. Every event pays 20, 15, 10 and 5 points by win rate.",
    },
    "san-bidet-cebu": {
      reports,
      ask: "Four new reports came in, and somebody made a mess of them. Which ones go on the map?",
      rule: "Approve a report only if it's in Cebu, has a bidet, is rated 1 to 5, and isn't within 20 m of an approved pin.",
    },
  };
  if (cache.size > 8) cache.clear();
  cache.set(day, jobs);
  return jobs;
}
