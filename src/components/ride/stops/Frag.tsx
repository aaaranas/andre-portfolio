"use client";
import { useState } from "react";
import { motion } from "motion/react";
import { AXES, START_WEIGHTS, rank } from "@/lib/shift/data";
import { useJob } from "../context";
import { HandIn } from "../JobCard";

const INKS = ["#0d6b53", "#d3203d", "#9a5200", "#6a3fb5", "#1f6f9c"];

export default function FragDemo() {
  const [weights, setWeights] = useState(START_WEIGHTS);
  const { job } = useJob("frag-avenue");

  const ranked = rank(weights);
  const top = ranked[0];
  const mine = ranked.find((b) => b.name === job.bottle)!;
  const gap = mine === top ? top.score - ranked[1].score : top.score - mine.score;
  const best = mine.parts.indexOf(Math.max(...mine.parts));

  return (
    <div className="d-frag">
      <fieldset className="mixer">
        <legend>What matters today?</legend>
        {AXES.map((a, i) => (
          <label key={a} style={{ "--ink": INKS[i] } as React.CSSProperties}>
            <span>{a}</span>
            <input
              type="range" min={1} max={5} step={1} value={weights[i]}
              onChange={(e) => {
                const v = Number(e.target.value);
                setWeights((w) => w.map((x, j) => (j === i ? v : x)));
              }}
            />
          </label>
        ))}
      </fieldset>
      <ol className="ranks">
        {ranked.map((b) => (
          <motion.li key={b.name} className={b === mine ? "is-mine" : undefined} layout transition={{ type: "spring", stiffness: 420, damping: 32 }}>
            <span className="rank-name">{b.name}</span>
            <span className="rank-score">{b.score.toFixed(1)}</span>
            <span className="rank-bar" aria-hidden>
              {b.parts.map((p, i) => (
                <motion.i key={i} style={{ background: INKS[i] }} initial={false} animate={{ width: `${p}%` }} transition={{ type: "spring", stiffness: 300, damping: 30 }} />
              ))}
            </span>
          </motion.li>
        ))}
      </ol>
      <p className="demo-note" aria-live="polite">
        <strong>{mine.name}</strong> {mine === top ? "leads" : "trails"} by {gap.toFixed(1)}. {AXES[best]} gives it the most, {mine.parts[best].toFixed(1)} points. Sample bottles, scored like the advisor in an earlier version.
      </p>
      <HandIn stop="frag-avenue" answer={{ weights }}>Hand in these weights</HandIn>
    </div>
  );
}
