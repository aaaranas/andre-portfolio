"use client";
import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { useRide } from "../context";

/** A small sample curriculum. `at` is the grid cell: column, row. */
const SUBJECTS: { code: string; needs: string[]; at: [number, number] }[] = [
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
const by = Object.fromEntries(SUBJECTS.map((s) => [s.code, s]));

/** Everything that sits, directly or not, behind a subject. */
function downstream(code: string): Set<string> {
  const out = new Set<string>();
  const walk = (c: string) => {
    for (const s of SUBJECTS) if (s.needs.includes(c) && !out.has(s.code)) { out.add(s.code); walk(s.code); }
  };
  walk(code);
  return out;
}
const UNLOCKS = Object.fromEntries(SUBJECTS.map((s) => [s.code, downstream(s.code)]));

const CW = 103, CH = 74, BW = 87, BH = 40;
const pos = ([c, r]: [number, number]) => [c * CW + 4, r * CH + 8] as const;

export default function IrregDemo() {
  const [passed, setPassed] = useState<Set<string>>(() => new Set(["Programming 1"]));
  const { board } = useRide();

  const open = useMemo(
    () => SUBJECTS.filter((s) => !passed.has(s.code) && s.needs.every((n) => passed.has(n)))
      .sort((a, b) => UNLOCKS[b.code].size - UNLOCKS[a.code].size),
    [passed],
  );

  const toggle = (code: string) => {
    setPassed((prev) => {
      const next = new Set(prev);
      if (next.has(code)) {
        // Un-passing a prerequisite un-passes everything that relied on it.
        next.delete(code);
        for (const d of UNLOCKS[code]) next.delete(d);
      } else next.add(code);
      return next;
    });
    board("irregskolar");
  };

  return (
    <div className="d-irreg">
      <div className="graph-wrap">
        <div className="graph" style={{ width: CW * 6 - 8, height: CH * 3 - 14 }}>
          <svg width={CW * 6 - 8} height={CH * 3 - 14} aria-hidden="true">
            {SUBJECTS.flatMap((s) => s.needs.map((n) => {
              const [x1, y1] = pos(by[n].at);
              const [x2, y2] = pos(s.at);
              const a = [x1 + BW, y1 + BH / 2], b = [x2, y2 + BH / 2];
              const d = `M${a[0]} ${a[1]}C${a[0] + 14} ${a[1]} ${b[0] - 14} ${b[1]} ${b[0]} ${b[1]}`;
              return (
                <g key={n + s.code}>
                  <path d={d} className="edge" />
                  <motion.path d={d} className="edge is-on" initial={false} animate={{ pathLength: passed.has(n) ? 1 : 0, opacity: passed.has(n) ? 1 : 0 }} transition={{ duration: 0.4 }} />
                </g>
              );
            }))}
          </svg>
          {SUBJECTS.map((s) => {
            const [left, top] = pos(s.at);
            const state = passed.has(s.code) ? "passed" : open.includes(s) ? "open" : "locked";
            return (
              <motion.button
                key={s.code} className={`subj is-${state}`} style={{ left, top, width: BW, height: BH }}
                disabled={state === "locked"} aria-pressed={state === "passed"} onClick={() => toggle(s.code)}
                animate={{ scale: state === "open" ? [1, 1.12, 1] : 1 }} transition={{ duration: 0.35, delay: state === "open" ? 0.25 : 0 }}
                whileTap={{ scale: 0.92 }}
              >
                {s.code}
              </motion.button>
            );
          })}
        </div>
      </div>
      <div className="next-up" aria-live="polite">
        <h3>{open.length ? "Take next" : "Nothing left to take. Congrats!"}</h3>
        <ol>
          {open.map((s) => (
            <motion.li key={s.code} layout initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
              <span>{s.code}</span>
              <span>{UNLOCKS[s.code].size ? `unlocks ${UNLOCKS[s.code].size}` : "last in line"}</span>
            </motion.li>
          ))}
        </ol>
      </div>
      <p className="demo-note">Tap a subject to pass it. Sample curriculum.</p>
    </div>
  );
}
