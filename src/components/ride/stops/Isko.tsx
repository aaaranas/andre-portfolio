"use client";
/**
 * Four finals to call. Every result re-ranks the season by the rule IskoArena
 * itself uses: in each event the colleges are ordered by win rate and earn 20,
 * 15, 10 or 5 points for it. The bars wait for the judge.
 */
import { useState } from "react";
import { motion } from "motion/react";
import { CODES, COLLEGES, POINTS, standings, type College } from "@/lib/shift/data";
import { useJob } from "../context";
import { HandIn } from "../JobCard";

export default function IskoDemo() {
  const { job, receipt } = useJob("iskoarena");
  const { played, today, college } = job;
  const [winners, setWinners] = useState<(College | undefined)[]>(today.map(() => undefined));
  const complete = winners.every(Boolean);
  const judged = receipt?.reveal?.kind === "season" && receipt.sent === JSON.stringify({ winners }) ? receipt.reveal.table : undefined;
  const table = judged ?? standings(played);
  const record = (event: string, c: College) => {
    const of = played.filter((m) => m.event === event);
    return `${of.filter((m) => m.won === c).length}–${of.filter((m) => m.lost === c).length}`;
  };

  return (
    <div className="d-isko">
      <table className="finals">
        <thead><tr><th scope="col">Won–lost</th>{CODES.map((c) => <th key={c} scope="col" className={c === college ? "is-mine" : undefined}>{c}</th>)}</tr></thead>
        <tbody>
          {today.map(({ event, sides }, i) => (
            <tr key={event}>
              <th scope="row">{event}</th>
              {CODES.map((c) => (
                <td key={c}>
                  {sides.includes(c) ? (
                    <button aria-pressed={winners[i] === c} aria-label={`${c} win the ${event} final. Now ${record(event, c)}`} style={{ background: COLLEGES[c].color }}
                      onClick={() => setWinners(winners.map((w, j) => (j === i ? c : w)))}>
                      {record(event, c)}{winners[i] === c && <b>Win</b>}
                    </button>
                  ) : record(event, c)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="season-when">{judged ? "Season, after your finals" : "Season, before today's finals"}</p>
      <ol className="season" aria-label="Season standings">
        {table.map((t) => (
          <motion.li key={t.code} layout transition={{ type: "spring", stiffness: 420, damping: 32 }}>
            <span className="season-code">{t.code}</span>
            <span className="season-bar"><motion.i style={{ background: COLLEGES[t.code].color }} initial={false} animate={{ scaleX: t.points / (POINTS[0] * today.length) }} /></span>
            <span className="season-pts">{t.points}</span>
          </motion.li>
        ))}
      </ol>
      <HandIn stop="iskoarena" answer={complete ? { winners } : undefined}>Call the finals</HandIn>
      <p className="demo-note">Coloured cells play today. Ties go to more wins, then to the alphabet. Sample results.</p>
    </div>
  );
}
