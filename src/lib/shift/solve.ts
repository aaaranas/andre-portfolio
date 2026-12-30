/** The algorithms behind the jobs. No framework, no I/O. */
import { BOTTLES, LINKS, SUBJECTS, linkBetween, offered, rank, type College, type Link, type Mode, type standings } from "./data";

export type Leg = { from: string; to: string; mode: Mode; min: number };

/** Dijkstra. Returns the legs, plus the order in which places were settled. */
export function dijkstra(from: string, to: string, links: readonly Link[] = LINKS) {
  const dist = new Map<string, number>([[from, 0]]);
  const via = new Map<string, Leg>();
  const settled: string[] = [];
  for (;;) {
    let here: string | undefined;
    for (const [n, d] of dist)
      if (!settled.includes(n) && (here === undefined || d < dist.get(here)!)) here = n;
    if (here === undefined) break;
    settled.push(here);
    if (here === to) break;
    for (const [a, b, mode, min] of links) {
      const next = a === here ? b : b === here ? a : undefined;
      if (!next || settled.includes(next)) continue;
      const d = dist.get(here)! + min;
      if (d < (dist.get(next) ?? Infinity)) {
        dist.set(next, d);
        via.set(next, { from: here, to: next, mode, min });
      }
    }
  }
  const legs: Leg[] = [];
  for (let n = to; n !== from; ) {
    const leg = via.get(n);
    if (!leg) break;
    legs.unshift(leg);
    n = leg.from;
  }
  return { legs, settled, total: dist.get(to) ?? 0 };
}

/** Minutes for a path the visitor built, or undefined if a leg doesn't exist. */
export function timeOf(path: readonly string[], closed: readonly string[]) {
  let total = 0;
  for (let i = 1; i < path.length; i++) {
    const link = linkBetween(path[i - 1], path[i]);
    if (!link || (closed.includes(link[0]) && closed.includes(link[1]))) return undefined;
    total += link[3];
  }
  return total;
}

/** By how much a bottle leads (or trails) the best of the others. */
export function leadOf(bottle: string, weights: readonly number[]) {
  const table = rank(weights);
  const mine = table.find((b) => b.name === bottle)!.score;
  return mine - table.find((b) => b.name !== bottle)!.score;
}

/** Every setting of five sliders from 1 to 5, tried one by one. */
export function bestWeights(bottle: string) {
  let best: { weights: number[]; lead: number } = { weights: [], lead: -Infinity };
  let tried = 0;
  const n = BOTTLES[0].scores.length;
  for (let code = 0; code < 5 ** n; code++) {
    const weights = Array.from({ length: n }, (_, i) => (Math.floor(code / 5 ** i) % 5) + 1);
    const lead = leadOf(bottle, weights);
    tried++;
    if (lead > best.lead + 1e-9) best = { weights, lead };
  }
  return { ...best, tried };
}

const bit = Object.fromEntries(SUBJECTS.map((s, i) => [s.code, 1 << i]));
const NEEDS = SUBJECTS.map((s) => s.needs.reduce((m, n) => m | bit[n], 0));
const THESIS = bit.Thesis;
const open = (done: number, late: string, semester: number) =>
  SUBJECTS.flatMap((s, i) => (!(done & (1 << i)) && (done & NEEDS[i]) === NEEDS[i] && offered(s.code, late, semester) ? [1 << i] : []));

function subsets(items: number[], max: number): number[] {
  let out = [0];
  for (const x of items) out = out.concat(out.filter((s) => count(s) < max).map((s) => s | x));
  return out;
}
const count = (m: number) => { let n = 0; for (; m; m &= m - 1) n++; return n; };

/** Fewest semesters to pass Thesis: breadth-first over sets of passed subjects, each set one bitmask. */
export function bestSemesters(passed: readonly string[], load: number, late: string) {
  const start = passed.reduce((m, c) => m | bit[c], 0);
  let layer = new Map<number, number[]>([[start, []]]);
  const seen = new Set<string>();
  let states = 0;
  for (let semester = 1; semester <= 24; semester++) {
    const next = new Map<number, number[]>();
    for (const [done, plan] of layer) {
      for (const take of subsets(open(done, late, semester), load)) {
        const now = done | take;
        const key = `${now} ${semester % 2}`;
        if (seen.has(key)) continue;
        seen.add(key);
        states++;
        if (now & THESIS) return { length: semester, plan: [...plan, take].map(names), states };
        next.set(now, [...plan, take]);
      }
    }
    layer = next;
  }
  throw new Error("no way to graduate");
}
const names = (m: number) => SUBJECTS.filter((_, i) => m & (1 << i)).map((s) => s.code);

/** Always a full load, but bottom of the chart first: how long an unplanned degree takes. */
export function carelessSemesters(passed: readonly string[], load: number, late: string) {
  let done = passed.reduce((m, c) => m | bit[c], 0);
  let semester = 0;
  while (!(done & THESIS)) {
    semester++;
    for (const s of open(done, late, semester).reverse().slice(0, load)) done |= s;
  }
  return semester;
}

/** First on points, then on events won. Level on both means nobody is champion. */
export function champion(table: ReturnType<typeof standings>): College | undefined {
  const [a, b] = table;
  return a.points === b.points && a.firsts === b.firsts ? undefined : a.code;
}

/** Haversine distance in metres. */
export function metres([lat1, lon1]: readonly [number, number], [lat2, lon2]: readonly [number, number]) {
  const r = Math.PI / 180;
  const h = Math.sin(((lat2 - lat1) * r) / 2) ** 2 + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(((lon2 - lon1) * r) / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.sqrt(h));
}
