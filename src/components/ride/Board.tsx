"use client";
import { useId, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { Project } from "@/lib/data/projects";
import { IN_FILE } from "@/lib/in-file";
import { PLAYABLE, STOPS } from "@/lib/ride";
import { SITE, projectPath } from "@/lib/site";
import { useRide } from "./context";

/**
 * The conductor's end of a ticket. Every playable stop has a number, and
 * playing one punches it out on all the tickets. The route map announces the
 * same count, so this copy is only for the eyes.
 */
function Punch({ stop }: { stop: number }) {
  const { aboard } = useRide();
  return (
    <div className="punch" aria-hidden="true">
      <span className="punch-no">12K</span>
      <ol>
        {PLAYABLE.map((id, i) => (
          <li key={id} className={i + 1 === stop ? "is-here" : undefined}>
            {i + 1}
            {aboard.includes(id) && <motion.i initial={{ scale: 1.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 700, damping: 22 }} />}
          </li>
        ))}
      </ol>
    </div>
  );
}

/** A fare ticket the size of a billboard, on two posts. Every stop is one; `skin` is its paper stock. */
export function Board({
  id,
  skin,
  label,
  children,
}: {
  id: string;
  skin: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="stop" tabIndex={-1} aria-label={label}>
      <motion.div
        className={`board skin-${skin}`}
        initial={{ rotate: 2.2, y: 26 }}
        whileInView={{ rotate: 0, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ type: "spring", stiffness: 120, damping: 9 }}
      >
        <div className="board-face">
          {id !== "contact" && <Punch stop={STOPS.findIndex((s) => s.id === id)} />}
          {id === "contact" ? children : <div className="board-body">{children}</div>}
        </div>
      </motion.div>
    </section>
  );
}

/** Left half of a project billboard: the facts, with the full write-up a tap away. */
export function ProjectBoard({
  project,
  skin,
  children,
}: {
  project: Project;
  skin: string;
  children: React.ReactNode;
}) {
  const [story, setStory] = useState(false);
  const panel = useId();
  return (
    <Board id={project.id} skin={skin} label={project.name}>
      <div className="pb">
        <div className="pb-copy">
          <h2 className="pb-name">{project.name}</h2>
          <p className="pb-tag">{project.tagline}</p>
          <div id={panel} className="pb-panel">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={story ? "story" : "facts"}
                initial={{ x: story ? 40 : -40, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: story ? -40 : 40, opacity: 0 }}
                transition={{ type: "spring", stiffness: 380, damping: 34 }}
              >
                {story ? (
                  <p className="pb-story">{project.description}</p>
                ) : (
                  <>
                    <ul className="pb-metrics">
                      {project.metrics.map((m) => <li key={m}>{m}</li>)}
                    </ul>
                    <p className="pb-stack">{project.stack.join(", ")}</p>
                    <a className="pb-more" href={(IN_FILE ? SITE : "") + projectPath(project)}>How {project.name} works</a>
                  </>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="pb-links">
            {project.live && <a className="btn is-solid" href={project.live} target="_blank" rel="noopener noreferrer">Open the live site</a>}
            <a className="btn" href={project.github} target="_blank" rel="noopener noreferrer">Source</a>
            <button className="btn" aria-expanded={story} aria-controls={panel} onClick={() => setStory(!story)}>
              {story ? "Back to the facts" : "Read the story"}
            </button>
          </div>
        </div>
        <div className="pb-demo">{children}</div>
      </div>
    </Board>
  );
}
