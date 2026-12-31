"use client";
/**
 * Four finals to call. Every result re-ranks the season by the rule IskoArena
 * itself uses: in each event the colleges are ordered by win rate and earn 20,
 * 15, 10 or 5 points for it. The bars wait for the judge.
 */
import { motion } from "motion/react";
import { CODES, POINTS, standings, type College } from "@/lib/shift/data";
import { jobOf, revealed, useDaily, type Game, type Play } from "../jobs";

export function useIsko({ shift }: Play): Game {
  const { job, receipt } = jobOf(shift, "iskoarena");
  const { played, today, college } = job;
  const [winners, setWinners] = useDaily<(College | undefined)[]>(shift.jobs.day, () => today.map(() => undefined));
  const left = winners.filter((w) => !w).length;
  const reveal = revealed(receipt, { winners });
  const after = reveal?.kind === "season" ? reveal.table : undefined;
  const record = (event: string, c: College) => {
    const of = played.filter((m) => m.event === event);
    return `${of.filter((m) => m.won === c).length}–${of.filter((m) => m.lost === c).length}`;
  };

  return {
    answer: left ? undefined : { winners },
    hand: "Call the finals",
    status: <p>{left ? `${left} still to call. ` : ""}<span className="fine">Ties go to more wins, then the alphabet. Sample results.</span></p>,
    board: (
      <div className="g-isko">
        <table>
          <thead><tr><th scope="col">Won–lost</th>{CODES.map((c) => <th key={c} scope="col" className={c === college ? "is-mine" : undefined}>{c}</th>)}</tr></thead>
          <tbody>
            {today.map(({ event, sides }, i) => (
              <tr key={event}>
                <th scope="row">{event}</th>
                {CODES.map((c) => (
                  <td key={c}>
                    {sides.includes(c) ? (
                      <button aria-pressed={winners[i] === c} aria-label={`${c} win the ${event} final. Now ${record(event, c)}`}
                        onClick={() => setWinners(winners.map((w, j) => (j === i ? c : w)))}>
                        {winners[i] === c ? "Win" : record(event, c)}
                      </button>
                    ) : record(event, c)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <div className="season">
          <p>{after ? "Season, after your finals" : "Season, before the finals"}</p>
          <ol aria-label="Season standings">
            {(after ?? standings(played)).map((t) => (
              <motion.li key={t.code} layout="position" className={t.code === college ? "is-mine" : undefined} transition={{ type: "spring", stiffness: 420, damping: 34 }}>
                <span>{t.code}</span><i aria-hidden="true"><u style={{ width: `${(t.points / (POINTS[0] * today.length)) * 100}%` }} /></i><b>{t.points}</b>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    ),
  };
}
