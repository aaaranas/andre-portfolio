"use client";
import { motion } from "motion/react";
import type { Project } from "@/lib/data/projects";
import { PLAYABLE, STOPS, type PlayableId } from "@/lib/ride";
import { useRide } from "./context";
import { JobCard } from "./JobCard";

/**
 * The conductor's end of a ticket. Every playable stop has a number, and
 * finishing its job punches it out on all the tickets. The route map announces the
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

/** A project's ticket: the passenger and their job on the left, the thing to play on the right. */
export function ProjectBoard({ project, stop, skin, children }: { project: Project; stop: PlayableId; skin: string; children: React.ReactNode }) {
  return (
    <Board id={project.id} skin={skin} label={project.name}>
      <div className="pb">
        <JobCard project={project} stop={stop} />
        <div className="pb-demo">{children}</div>
      </div>
    </Board>
  );
}
