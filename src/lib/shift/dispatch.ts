/** The browser's side of a shift: hand a job in, get a verdict back. */
import { PLAYABLE, type PlayableId } from "@/lib/ride";
import type { Verdict } from "./judge";
import type { Jobs } from "./jobs";

export type Log = { fares: number[]; tries: number[]; pass?: string };
/** `trip` is the whole round trip and `ms` the server's own share of it. */
export type Receipt = Verdict & Log & { ms: number; trip: number; sent: string };

export async function handIn(stop: PlayableId, day: string, answer: object, log: Log): Promise<Receipt> {
  const began = performance.now();
  const took = () => Math.max(1, Math.round(performance.now() - began));
  const sent = JSON.stringify(answer);
  // The one-file copy has no server, so it brings the judge along.
  if (process.env.NEXT_PUBLIC_IN_FILE === "1") {
    const { judge } = await import("./judge");
    const at = PLAYABLE.indexOf(stop);
    const tries = log.tries.map((t, i) => (i === at ? t + 1 : t));
    const verdict = judge(stop, JSON.parse(sent), day, tries[at]);
    return { ...verdict, tries, fares: log.fares.map((f, i) => (i === at ? Math.max(f, verdict.fare) : f)), ms: took(), trip: took(), sent };
  }
  const res = await fetch(`/api/shift/${stop}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ day, answer, pass: log.pass }),
    signal: AbortSignal.timeout(12000),
  });
  const reply = await res.json();
  if (!res.ok) throw new Error(res.status === 409 ? "stale" : reply.error);
  return { ...reply, trip: took(), sent };
}

export async function todaysJobs(): Promise<Jobs> {
  const res = await fetch("/api/shift");
  if (!res.ok) throw new Error();
  return res.json();
}
