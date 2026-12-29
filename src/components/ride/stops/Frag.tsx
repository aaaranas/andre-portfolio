"use client";
import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { useRide } from "../context";

const AXES = ["Weather", "Occasion", "Rotation", "Longevity", "Your rating"] as const;
const INKS = ["#0d6b53", "#d3203d", "#9a5200", "#6a3fb5", "#1f6f9c"];

/** Invented bottles. The arithmetic below is real; nothing is narrated. */
const BOTTLES = [
  { name: "Calamansi Cologne", scores: [94, 58, 80, 31, 76] },
  { name: "Sampaguita Night", scores: [52, 92, 66, 70, 88] },
  { name: "Salt & Cedar", scores: [77, 70, 28, 90, 69] },
  { name: "Tablea Reserve", scores: [22, 81, 95, 94, 84] },
];

export default function FragDemo() {
  const [weights, setWeights] = useState([3, 2, 2, 1, 2]);
  const { board } = useRide();

  const ranked = useMemo(() => {
    const total = weights.reduce((a, b) => a + b, 0) || 1;
    return BOTTLES.map((b) => {
      const parts = b.scores.map((s, i) => (s * weights[i]) / total);
      const best = parts.indexOf(Math.max(...parts));
      return { ...b, parts, best, score: parts.reduce((a, c) => a + c, 0) };
    }).sort((a, b) => b.score - a.score);
  }, [weights]);

  const top = ranked[0];
  const gap = top.score - ranked[1].score;

  return (
    <div className="d-frag">
      <fieldset className="mixer">
        <legend>What matters today?</legend>
        {AXES.map((a, i) => (
          <label key={a} style={{ "--ink": INKS[i] } as React.CSSProperties}>
            <span>{a}</span>
            <input
              type="range" min={0} max={5} step={1} value={weights[i]}
              onChange={(e) => {
                const v = Number(e.target.value);
                setWeights((w) => w.map((x, j) => (j === i ? v : x)));
                board("frag-avenue");
              }}
            />
          </label>
        ))}
      </fieldset>
      <ol className="ranks">
        {ranked.map((b) => (
          <motion.li key={b.name} layout transition={{ type: "spring", stiffness: 420, damping: 32 }}>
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
        <strong>{top.name}</strong>, by {gap.toFixed(1)}: {AXES[top.best].toLowerCase()} alone gives it {top.parts[top.best].toFixed(1)} of its {top.score.toFixed(1)} points. Sample bottles, scored like the advisor in an earlier version.
      </p>
    </div>
  );
}
