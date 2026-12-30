/**
 * The small sample worlds the six jobs are played in. The demos draw them and
 * the judge works on the same copies, so the two can never disagree.
 */

/* ── Pitik ── */
export const LOOK_NAMES = ["Natural", "Fiesta", "Lola's album", "Night bus", "Newsprint"] as const;
/** Half the width of the white frame in the viewfinder, in its own pixels. */
export const FRAME = 34;

/* ── Frag Avenue: invented bottles, scored 0 to 100 on five things ── */
export const AXES = ["Weather", "Occasion", "Rotation", "Longevity", "Your rating"] as const;
export const BOTTLES = [
  { name: "Calamansi Cologne", scores: [94, 58, 80, 31, 76] },
  { name: "Sampaguita Night", scores: [52, 92, 66, 70, 88] },
  { name: "Salt & Cedar", scores: [77, 70, 28, 90, 69] },
  { name: "Tablea Reserve", scores: [22, 81, 95, 94, 84] },
];
export const START_WEIGHTS = [3, 2, 2, 2, 2];

export function rank(weights: readonly number[]) {
  const total = weights.reduce((a, b) => a + b, 0) || 1;
  return BOTTLES.map((b) => {
    const parts = b.scores.map((s, i) => (s * weights[i]) / total);
    return { ...b, parts, score: parts.reduce((a, c) => a + c, 0) };
  }).sort((a, b) => b.score - a.score);
}

/* ── Komyut ta Bai: real places at their real coordinates, rounded sample times ── */
export type Mode = "bus" | "v-hire" | "ferry";
export type Link = readonly [a: string, b: string, mode: Mode, min: number];
export const LINKS: readonly Link[] = [
  ["Cebu City", "Danao", "bus", 75],
  ["Danao", "Bogo", "bus", 110],
  ["Cebu City", "Hagnaya", "v-hire", 190],
  ["Bogo", "Hagnaya", "bus", 25],
  ["Hagnaya", "Santa Fe", "ferry", 80],
  ["Danao", "Camotes", "ferry", 130],
  ["Cebu City", "Toledo", "v-hire", 90],
  ["Cebu City", "Carcar", "bus", 80],
  ["Toledo", "Carcar", "bus", 85],
  ["Carcar", "Argao", "bus", 50],
  ["Carcar", "Moalboal", "bus", 95],
  ["Argao", "Oslob", "bus", 85],
  ["Moalboal", "Oslob", "bus", 100],
];
export const linkBetween = (a: string, b: string) =>
  LINKS.find(([x, y]) => (x === a && y === b) || (x === b && y === a));

/* ── IrregSkolar: a small sample curriculum. `at` is its place on the chart. ── */
export const SUBJECTS: { code: string; needs: string[]; at: [column: number, row: number] }[] = [
  { code: "Programming 1", needs: [], at: [0, 0] },
  { code: "Discrete Math", needs: [], at: [0, 2] },
  { code: "Programming 2", needs: ["Programming 1"], at: [1, 0] },
  { code: "Architecture", needs: ["Programming 1", "Discrete Math"], at: [1, 2] },
  { code: "Data Structures", needs: ["Programming 2", "Discrete Math"], at: [2, 1] },
  { code: "Databases", needs: ["Data Structures"], at: [3, 0] },
  { code: "Algorithms", needs: ["Data Structures"], at: [3, 1] },
  { code: "Operating Systems", needs: ["Data Structures", "Architecture"], at: [3, 2] },
  { code: "Software Eng.", needs: ["Databases"], at: [4, 0] },
  { code: "Thesis", needs: ["Software Eng.", "Algorithms"], at: [5, 1] },
];
/** Semesters count from 1, and `late` is only offered in the even ones. */
export const offered = (code: string, late: string, semester: number) => code !== late || semester % 2 === 0;

/* ── IskoArena: its real scoring rule (lib/standings.ts there), on sample results ── */
export const COLLEGES = {
  COS: { team: "Scions", color: "#8cc4f0" },
  CSS: { team: "Stallions", color: "#7fd8b0" },
  CCAD: { team: "Phoenix", color: "#c9b2f5" },
  SOM: { team: "Tycoons", color: "#ffbe4d" },
} as const;
export type College = keyof typeof COLLEGES;
export const CODES = Object.keys(COLLEGES) as College[];
export const POINTS = [20, 15, 10, 5];
export type Result = { event: string; won: College; lost: College };

/** In each event the colleges are ordered by win rate, then wins, then name, and earn 20, 15, 10 or 5 points. */
export function standings(results: readonly Result[]) {
  const total = Object.fromEntries(CODES.map((c) => [c, { points: 0, firsts: 0 }])) as Record<College, { points: number; firsts: number }>;
  for (const event of new Set(results.map((m) => m.event))) {
    const tally = new Map<College, { w: number; n: number }>();
    for (const m of results) {
      if (m.event !== event) continue;
      for (const c of [m.won, m.lost]) {
        const t = tally.get(c) ?? { w: 0, n: 0 };
        tally.set(c, { w: t.w + (c === m.won ? 1 : 0), n: t.n + 1 });
      }
    }
    [...tally]
      .sort(([a, x], [b, y]) => y.w / y.n - x.w / x.n || y.w - x.w || a.localeCompare(b))
      .forEach(([c], place) => {
        total[c].points += POINTS[place];
        if (place === 0) total[c].firsts++;
      });
  }
  return CODES.map((code) => ({ code, ...total[code] })).sort((a, b) => b.points - a.points || b.firsts - a.firsts);
}
