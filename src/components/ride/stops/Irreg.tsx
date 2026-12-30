"use client";
import { useState } from "react";
import { motion } from "motion/react";
import { SUBJECTS, offered } from "@/lib/shift/data";
import { useJob } from "../context";
import { HandIn } from "../JobCard";

const by = Object.fromEntries(SUBJECTS.map((s) => [s.code, s]));

const CW = 103, CH = 74, BW = 87, BH = 40;
const pos = ([c, r]: [number, number]) => [c * CW + 4, r * CH + 8] as const;

export default function IrregDemo() {
  const { job } = useJob("irregskolar");
  const { load, late } = job;
  const [semesters, setSemesters] = useState<string[][]>([]);
  const [taking, setTaking] = useState<string[]>([]);
  const passed = new Set([...job.passed, ...semesters.flat()]);
  const now = semesters.length + 1;
  const done = passed.has("Thesis");
  const isOpen = (code: string) => !passed.has(code) && by[code].needs.every((n) => passed.has(n));

  const toggle = (code: string) =>
    setTaking((t) => (t.includes(code) ? t.filter((c) => c !== code) : t.length < load ? [...t, code] : t));
  const finish = () => { setSemesters([...semesters, taking]); setTaking([]); };
  const restart = () => { setSemesters([]); setTaking([]); };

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
            const wait = !offered(s.code, late, now);
            const picked = taking.includes(s.code);
            const state = passed.has(s.code) ? "passed" : picked ? "taking" : isOpen(s.code) && !wait ? "open" : "locked";
            return (
              <motion.button
                key={s.code} className={`subj is-${state}`} style={{ left, top, width: BW, height: BH }}
                disabled={state === "passed" || state === "locked" || (state === "open" && taking.length >= load)} aria-pressed={picked} onClick={() => toggle(s.code)}
                animate={{ scale: state === "open" ? [1, 1.12, 1] : 1 }} transition={{ duration: 0.35 }}
                whileTap={{ scale: 0.92 }}
              >
                {s.code}{s.code === late && !passed.has(late) && <small>{wait ? "not this sem" : "offered now"}</small>}
              </motion.button>
            );
          })}
        </div>
      </div>
      <div className="terms">
        <ol aria-label="Your plan">
          {semesters.map((s, i) => <li key={i}><b>{i + 1}</b> {s.join(", ") || "Nothing taken"}</li>)}
          {!done && <li className="is-now" aria-live="polite"><b>{now}</b> {taking.join(", ") || `Tap up to ${load} subjects above`}</li>}
        </ol>
      </div>
      <HandIn stop="irregskolar" answer={done ? { semesters } : undefined}
        extra={<>
          {!done && <button className="btn" onClick={finish}>{taking.length ? `Finish semester ${now}` : `Skip semester ${now}`}</button>}
          {semesters.length > 0 && <button className="btn" onClick={restart}>Start over</button>}
        </>}>
        Hand in this plan
      </HandIn>
      <p className="demo-note">Dark subjects are passed. Sample curriculum.</p>
    </div>
  );
}
