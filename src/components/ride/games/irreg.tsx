"use client";
import { SUBJECTS, offered } from "@/lib/shift/data";
import { jobOf, useDaily, type Game, type Play } from "../jobs";

const by = Object.fromEntries(SUBJECTS.map((s) => [s.code, s]));
/* The chart is six columns by three rows; a subject fills 88 by 50 of a 100 by 100 cell. */
const at = ([c, r]: [number, number]) => [c * 100 + 6, r * 100 + 25] as const;

export function useIrreg({ shift }: Play): Game {
  const { job } = jobOf(shift, "irregskolar");
  const { load, late } = job;
  const { day } = shift.jobs;
  const [semesters, setSemesters] = useDaily<string[][]>(day, () => []);
  const [taking, setTaking] = useDaily<string[]>(day, () => []);
  const passed = new Set([...job.passed, ...semesters.flat()]);
  const now = semesters.length + 1;
  const done = passed.has("Thesis");

  const toggle = (code: string) =>
    setTaking((t) => (t.includes(code) ? t.filter((c) => c !== code) : t.length < load ? [...t, code] : t));

  return {
    answer: done ? { semesters } : undefined,
    hand: "Hand in the plan",
    extra: (
      <>
        {!done && <button onClick={() => { setSemesters([...semesters, taking]); setTaking([]); }}>{taking.length ? "Finish" : "Skip"} semester {now}</button>}
        {semesters.length > 0 && <button onClick={() => { setSemesters([]); setTaking([]); }}>Start over</button>}
      </>
    ),
    status: <p aria-live="polite">{done ? `Done in ${semesters.length} semesters.` : `Semester ${now}: ${taking.join(", ") || "pick from the yellow ones"}.`} <span className="fine">Sample curriculum.</span></p>,
    board: (
      <div className="g-irreg">
        <div className="tree">
          <div className="tree-in">
            <svg viewBox="0 0 600 300" preserveAspectRatio="none" aria-hidden="true">
              {SUBJECTS.flatMap((s) => s.needs.map((n) => {
                const [x1, y1] = at(by[n].at), [x2, y2] = at(s.at);
                const [a, b] = [[x1 + 88, y1 + 25], [x2, y2 + 25]];
                return <path key={n + s.code} className={passed.has(n) ? "is-on" : undefined} d={`M${a[0]} ${a[1]}C${a[0] + 7} ${a[1]} ${b[0] - 7} ${b[1]} ${b[0]} ${b[1]}`} />;
              }))}
            </svg>
            {SUBJECTS.map((s) => {
              const [x, y] = at(s.at);
              const wait = !offered(s.code, late, now);
              const picked = taking.includes(s.code);
              const open = !passed.has(s.code) && !wait && s.needs.every((n) => passed.has(n));
              return (
                <button key={s.code} className={passed.has(s.code) ? "is-passed" : picked ? "is-taking" : open ? "is-open" : undefined}
                  style={{ left: `${x / 6}%`, top: `${y / 3}%` }} disabled={!open || (!picked && taking.length >= load)} aria-pressed={picked} onClick={() => toggle(s.code)}>
                  {s.code}{s.code === late && !passed.has(late) && <small>{wait ? "Next semester" : "Offered now"}</small>}
                </button>
              );
            })}
          </div>
        </div>
        <ol aria-label="Your plan">
          {semesters.map((s, i) => <li key={i}><b>{i + 1}</b> {s.join(", ") || "Nothing taken"}</li>)}
          {semesters.length === 0 && <li>Black is passed. Yellow can be taken now.</li>}
        </ol>
      </div>
    ),
  };
}
