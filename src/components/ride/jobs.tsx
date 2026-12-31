"use client";
/** The words and buttons every job shares. What differs from job to job is in games/. */
import { useState } from "react";
import { IN_FILE } from "@/lib/in-file";
import { PLAYABLE, type PlayableId } from "@/lib/ride";
import type { Receipt } from "@/lib/shift/dispatch";
import type { Jobs } from "@/lib/shift/jobs";
import type { useShift } from "./useShift";

export type Shift = ReturnType<typeof useShift>;
export type Game = {
  /** The part you play, on the sign or in a sheet. */
  board: React.ReactNode;
  /** What the sign shows when the job is played in a sheet, if that isn't the app. */
  poster?: React.ReactNode;
  /** Undefined until there is something to hand in. */
  answer?: object;
  hand: string;
  status?: React.ReactNode;
  extra?: React.ReactNode;
};
/** What a game needs from the ride. */
export type Play = { shift: Shift; wide: boolean };

export const jobOf = <K extends PlayableId>({ jobs, log, receipts, errors, busy, submit }: Shift, stop: K) => ({
  job: jobs[stop] as Jobs[K],
  fare: log.fares[PLAYABLE.indexOf(stop)],
  receipt: receipts[stop], error: errors[stop], busy: busy === stop,
  handIn: (answer: object) => void submit(stop, answer),
});

/** State that starts over when a new day's jobs are dealt. */
export function useDaily<T>(day: string, start: () => T) {
  const [held, setHeld] = useState(() => ({ day, value: start() }));
  if (held.day !== day) setHeld({ day, value: start() });
  const set = (next: T | ((was: T) => T)) =>
    setHeld((h) => ({ ...h, value: typeof next === "function" ? (next as (was: T) => T)(h.value) : next }));
  return [held.value, set] as const;
}

/** The judge's reveal, for as long as the board still shows the answer it was given. */
export const revealed = (receipt: Receipt | undefined, answer: object) =>
  receipt?.sent === JSON.stringify(answer) ? receipt.reveal : undefined;

export function JobText({ stop, game, shift, onWhy }: { stop: PlayableId; game: Game; shift: Shift; onWhy: () => void }) {
  const { job, receipt, error, fare } = jobOf(shift, stop);
  return (
    <>
      <p className="ask">{job.ask}</p>
      {!receipt && <p>{job.rule}</p>}
      <div role="status">
        {error ? <p>{error}</p> : receipt ? (
          <p><b>{receipt.ok ? `₱${receipt.fare} paid.` : "Not paid yet."}</b> {receipt.say} <button className="link" onClick={onWhy}>See how it was judged</button></p>
        ) : fare > 0 ? <p><b>₱{fare} paid</b> earlier today.</p> : null}
      </div>
      {game.status}
    </>
  );
}

export function HandIn({ stop, game, shift }: { stop: PlayableId; game: Game; shift: Shift }) {
  const { handIn, busy } = jobOf(shift, stop);
  return (
    <div className="hand">
      <button className="go" disabled={!game.answer || busy} onClick={(e) => {
        if (game.answer) handIn(game.answer);
        // In a sheet the verdict is at the top, and the board may have been scrolled.
        e.currentTarget.closest("dialog")?.scrollTo({ top: 0, behavior: "smooth" });
      }}>{busy ? "Checking" : game.hand}</button>
      {game.extra}
    </div>
  );
}

const CODE = "https://github.com/aaaranas/andre-portfolio/blob/main/src/lib/shift/judge.ts";

/** What was sent, and every step the server took with it. */
export function Judged({ stop, shift }: { stop: PlayableId; shift: Shift }) {
  const { receipt } = jobOf(shift, stop);
  if (!receipt) return null;
  return (
    <div className="judged">
      <p>{IN_FILE
        ? "This copy has no server, so the judge came along with the page."
        : "Your browser only gets the puzzle. The server works the answer out again when you hand yours in, and never trusts a score sent to it."}</p>
      <p><b>{IN_FILE ? "Judged" : "POST"}</b> {IN_FILE ? stop : `/api/shift/${stop}`}</p>
      <code>{receipt.sent}</code>
      <dl>{receipt.steps.map(([did, got]) => <div key={did}><dt>{did}</dt><dd>{got}</dd></div>)}</dl>
      <p>
        {IN_FILE ? `Took ${receipt.ms} ms. ` : `${receipt.trip} ms there and back, ${receipt.ms} ms of it on the server. Your fares are kept in a string signed with HMAC-SHA256, so there is no database. `}
        <a href={CODE} target="_blank" rel="noopener noreferrer">Read the judge&apos;s code</a>
      </p>
    </div>
  );
}
