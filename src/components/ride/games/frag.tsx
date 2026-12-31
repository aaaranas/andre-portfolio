"use client";
import { motion } from "motion/react";
import { AXES, START_WEIGHTS, rank } from "@/lib/shift/data";
import { jobOf, useDaily, type Game, type Play } from "../jobs";

const INKS = ["#1746a8", "#e2301b", "#ffb400", "#141414", "#f08b80"];

export function useFrag({ shift }: Play): Game {
  const { job } = jobOf(shift, "frag-avenue");
  const [weights, setWeights] = useDaily(shift.jobs.day, () => START_WEIGHTS);
  const ranked = rank(weights);
  const mine = ranked.find((b) => b.name === job.bottle)!;
  const lead = mine === ranked[0] ? mine.score - ranked[1].score : mine.score - ranked[0].score;

  return {
    answer: { weights },
    hand: "Hand in the sliders",
    status: <p aria-live="polite">{mine.name} {lead >= 0 ? "leads" : "trails"} by {Math.abs(lead).toFixed(1)}. <span className="fine">Sample bottles.</span></p>,
    board: (
      <div className="g-frag">
        <fieldset>
          <legend>What matters today</legend>
          {AXES.map((a, i) => (
            <label key={a} style={{ "--ink": INKS[i] } as React.CSSProperties}>
              <span>{a}</span>
              <input type="range" min={1} max={5} step={1} value={weights[i]}
                onChange={(e) => { const v = Number(e.target.value); setWeights((w) => w.map((x, j) => (j === i ? v : x))); }} />
            </label>
          ))}
        </fieldset>
        <ol>
          {ranked.map((b) => (
            <motion.li key={b.name} className={b === mine ? "is-mine" : undefined} layout="position" transition={{ type: "spring", stiffness: 420, damping: 34 }}>
              <span>{b.name}</span><b>{b.score.toFixed(1)}</b>
              <i aria-hidden="true">{b.parts.map((p, j) => <u key={j} style={{ background: INKS[j], width: `${p}%` }} />)}</i>
            </motion.li>
          ))}
        </ol>
      </div>
    ),
  };
}
