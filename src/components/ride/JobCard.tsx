"use client";
/** The left of a project ticket: a passenger with a job, what the server made of your answer, and the project's facts. */
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { Project } from "@/lib/data/projects";
import { IN_FILE } from "@/lib/in-file";
import type { PlayableId } from "@/lib/ride";
import { SITE, projectPath } from "@/lib/site";
import { useJob } from "./context";
import { Portrait } from "./Riders";

const CODE = "https://github.com/aaaranas/andre-portfolio/blob/main/src/lib/shift/judge.ts";
const TABS = { job: "The job", server: "Behind the counter", facts: "About the app" } as const;
type Tab = keyof typeof TABS;
const showServer = (stop: PlayableId) => dispatchEvent(new CustomEvent("counter", { detail: stop }));

function Job({ stop }: { stop: PlayableId }) {
  const { job, receipt, fare } = useJob(stop);
  return (
    <>
      <div className="job">
        <Portrait id={stop} mood={!receipt ? (fare ? "happy" : "ask") : receipt.ok ? "happy" : "no"} />
        <div className="job-say">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p key={receipt ? receipt.say + receipt.sent : job.ask} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
              {receipt?.say ?? job.ask}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>
      {receipt && <p className="job-rule"><b>The job:</b> {job.ask}</p>}
      <p className="job-rule">{job.rule}</p>
      {fare > 0 && (
        <motion.p key={fare} className="job-fare" initial={{ scale: 1.7, rotate: -16 }} animate={{ scale: 1, rotate: -4 }} transition={{ type: "spring", stiffness: 420, damping: 17 }}>
          <span>Paid</span> ₱{fare}
        </motion.p>
      )}
    </>
  );
}

function Counter({ stop }: { stop: PlayableId }) {
  const { receipt } = useJob(stop);
  if (!receipt) {
    return (
      <div className="counter">
        <p>{IN_FILE ? "This copy has no server, so the judge came along with the page." : "Your browser only gets the puzzle. The answer is worked out on the server, when you hand yours in."}</p>
        <p>Finish the job and this side shows what you sent and every step the judge took.</p>
      </div>
    );
  }
  return (
    <div className="counter">
      <p className="counter-req"><b>{IN_FILE ? "judge" : "POST"}</b> {IN_FILE ? stop : `/api/shift/${stop}`}</p>
      <code>{receipt.sent}</code>
      <dl>{receipt.steps.map(([did, got]) => <div key={did}><dt>{did}</dt><dd>{got}</dd></div>)}</dl>
      <p>
        {IN_FILE
          ? `Judged in this page in ${receipt.ms} ms. `
          : `${receipt.trip} ms there and back, ${receipt.ms} ms of it on the server. Your progress came back as a ticket signed with HMAC-SHA256, so there's no database. `}
        <a href={CODE} target="_blank" rel="noopener noreferrer">Read the judge&apos;s code</a>
      </p>
    </div>
  );
}

function Facts({ project }: { project: Project }) {
  return (
    <>
      <p className="pb-tag">{project.tagline}</p>
      <ul className="pb-metrics">{project.metrics.map((m) => <li key={m}>{m}</li>)}</ul>
      <p className="pb-stack">{project.stack.join(", ")}</p>
      <a className="pb-more" href={(IN_FILE ? SITE : "") + projectPath(project)}>How {project.name} works</a>
    </>
  );
}

export function JobCard({ project, stop }: { project: Project; stop: PlayableId }) {
  const [tab, setTab] = useState<Tab>("job");
  return (
    <div className="pb-copy" ref={(el) => {
      if (!el) return;
      const open = (e: Event) => {
        if ((e as CustomEvent).detail !== stop) return;
        setTab("server");
        if (!document.documentElement.classList.contains("ride-h")) el.scrollIntoView({ block: "center" });
      };
      addEventListener("counter", open);
      return () => removeEventListener("counter", open);
    }}>
      <h2 className="pb-name">{project.name}</h2>
      <div className="tabs" role="group" aria-label={project.name}>
        {(Object.keys(TABS) as Tab[]).map((t) => <button key={t} aria-pressed={t === tab} onClick={() => setTab(t)}>{TABS[t]}</button>)}
      </div>
      <div className="pb-panel">
        {tab === "job" ? <Job stop={stop} /> : tab === "server" ? <Counter stop={stop} /> : <Facts project={project} />}
      </div>
      <div className="pb-links">
        {project.live && <a className="btn is-solid" href={project.live} target="_blank" rel="noopener noreferrer">Open the live site</a>}
        <a className="btn" href={project.github} target="_blank" rel="noopener noreferrer">Source</a>
      </div>
    </div>
  );
}

/** The button that hands a job in, with the outcome next to it. */
export function HandIn({ stop, answer, children, extra }: {
  stop: PlayableId;
  /** Undefined until there is something to hand in. */
  answer?: object;
  children: React.ReactNode;
  extra?: React.ReactNode;
}) {
  const { handIn, busy, receipt, error } = useJob(stop);
  return (
    <div className="hand">
      <button className="btn is-hand" disabled={!answer || busy} onClick={() => answer && handIn(answer)}>{busy ? "Checking" : children}</button>
      {extra}
      <p className="hand-out" role="status">
        {error ?? (receipt && !busy && (
          <>
            <b>{receipt.ok ? `₱${receipt.fare} of ₱20.` : "Not yet."}</b> <span>{receipt.say} </span>
            <button onClick={() => showServer(stop)}>See how it was judged</button>
          </>
        ))}
      </p>
    </div>
  );
}
