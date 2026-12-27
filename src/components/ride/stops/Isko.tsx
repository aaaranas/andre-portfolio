"use client";
/**
 * Keep score at the intramurals. Every final re-ranks the season by the rule
 * IskoArena itself uses (lib/standings.ts there): in each event the colleges
 * are ordered by win percentage and earn 20, 15, 10 or 5 points for it.
 */
import { useState } from "react";
import { motion } from "motion/react";
import { useRide } from "../context";

const COLLEGES = {
  COS: { team: "Scions", color: "#5b9bff" },
  CSS: { team: "Stallions", color: "#2fd098" },
  CCAD: { team: "Phoenix", color: "#b9a2ff" },
  SOM: { team: "Tycoons", color: "#ffb42e" },
} as const;
type College = keyof typeof COLLEGES;
const CODES = Object.keys(COLLEGES) as College[];
const POINTS = [20, 15, 10, 5];

/** Winner first. */
type Result = { event: string; won: College; lost: College };
const r = (event: string, won: College, lost: College): Result => ({ event, won, lost });

const BASKETBALL = "Men's basketball", VOLLEYBALL = "Women's volleyball", MLBB = "MLBB", BADMINTON = "Mixed doubles badminton";
const PLAYED: Result[] = [
  r(BASKETBALL, "COS", "CCAD"), r(BASKETBALL, "CSS", "SOM"), r(BASKETBALL, "COS", "SOM"), r(BASKETBALL, "CSS", "CCAD"),
  r(VOLLEYBALL, "CCAD", "SOM"), r(VOLLEYBALL, "CCAD", "COS"), r(VOLLEYBALL, "CSS", "COS"), r(VOLLEYBALL, "SOM", "CSS"),
  r(MLBB, "SOM", "COS"), r(MLBB, "SOM", "CSS"), r(MLBB, "COS", "CCAD"),
  r(BADMINTON, "CSS", "CCAD"), r(BADMINTON, "COS", "SOM"),
];

/** `to` is the score that decides it; basketball just runs until it is called. */
type Match = { event: string; sides: [College, College]; score: [number, number]; step: number; to?: number; unit: string };
const LIVE: Match[] = [
  { event: BASKETBALL, sides: ["COS", "CSS"], score: [68, 68], step: 2, unit: "points" },
  { event: VOLLEYBALL, sides: ["CCAD", "CSS"], score: [2, 2], step: 1, to: 3, unit: "sets" },
  { event: MLBB, sides: ["SOM", "CCAD"], score: [1, 1], step: 1, to: 2, unit: "games" },
  { event: BADMINTON, sides: ["CSS", "SOM"], score: [1, 1], step: 1, to: 2, unit: "sets" },
];

function standings(results: Result[]) {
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

export default function IskoDemo() {
  const { board } = useRide();
  const [finals, setFinals] = useState<Result[]>([]);
  const [score, setScore] = useState<[number, number]>(LIVE[0].score);

  const match = LIVE[finals.length] as Match | undefined;
  const table = standings([...PLAYED, ...finals]);
  const [a, b] = score;
  const decided = match?.to !== undefined && Math.max(a, b) >= match.to;

  const add = (side: 0 | 1) => {
    if (!match) return;
    board("iskoarena");
    setScore(side ? [a, b + match.step] : [a + match.step, b]);
  };
  const callIt = () => {
    if (!match || a === b) return;
    const [home, away] = match.sides;
    setFinals([...finals, r(match.event, a > b ? home : away, a > b ? away : home)]);
    setScore(LIVE[finals.length + 1]?.score ?? [0, 0]);
  };
  const restart = () => { setFinals([]); setScore(LIVE[0].score); };

  return (
    <div className="d-isko">
      <div className="bug">
        {match ? (
          <>
            <p className="bug-event"><b>Live</b> {match.event}, in {match.unit}</p>
            {match.sides.map((code, i) => (
              <button key={`${match.event}${code}`} className="bug-side" style={{ background: COLLEGES[code].color }} disabled={decided}
                onClick={() => add(i as 0 | 1)} aria-label={`${code} ${COLLEGES[code].team} score. Now ${score[i]}`}>
                <span className="bug-code">{code}</span>
                <motion.span key={score[i]} className="bug-score" initial={{ y: -12 }} animate={{ y: 0 }} transition={{ type: "spring", stiffness: 600, damping: 15 }}>{score[i]}</motion.span>
                <span>{COLLEGES[code].team} +{match.step}</span>
              </button>
            ))}
            <button className="btn bug-final" disabled={a === b} onClick={callIt}>{a === b ? "Tied. Tap a team to score" : "Call it final"}</button>
          </>
        ) : (
          <>
            <p className="bug-champ" style={{ color: COLLEGES[table[0].code].color }}>{table[0].code} {COLLEGES[table[0].code].team} win the season!</p>
            <button className="btn bug-final" onClick={restart}>Play it again</button>
          </>
        )}
      </div>
      <ol className="season" aria-label="Season standings">
        {table.map((t) => (
          <motion.li key={t.code} layout transition={{ type: "spring", stiffness: 420, damping: 32 }}>
            <span className="season-code">{t.code}</span>
            <span className="season-bar"><motion.i style={{ background: COLLEGES[t.code].color }} initial={false} animate={{ scaleX: t.points / (POINTS[0] * LIVE.length) }} /></span>
            <span className="season-pts">{t.points}</span>
          </motion.li>
        ))}
      </ol>
      <p className="demo-note" role="status">{finals.length ? `${finals.at(-1)!.won} beat ${finals.at(-1)!.lost}. Season points updated.` : "Each final re-ranks the season. Sample scores."}</p>
    </div>
  );
}
