"use client";
import { createContext, useContext } from "react";
import { PLAYABLE, type PlayableId } from "@/lib/ride";
import type { Jobs } from "@/lib/shift/jobs";
import type { useShift } from "./useShift";

export type RideState = {
  /** Everyone whose job is done, in route order. */
  aboard: readonly PlayableId[];
  /** Pesos earned so far. */
  fares: number;
  shift: ReturnType<typeof useShift>;
};

export const RideContext = createContext<RideState | null>(null);
export function useRide() {
  const ride = useContext(RideContext);
  if (!ride) throw new Error("useRide outside the ride");
  return ride;
}

/** One stop's job and how it is going. */
export function useJob<K extends PlayableId>(stop: K) {
  const { jobs, log, receipts, errors, busy, submit } = useRide().shift;
  const at = PLAYABLE.indexOf(stop);
  return {
    job: jobs[stop] as Jobs[K], day: jobs.day, fare: log.fares[at], tries: log.tries[at],
    receipt: receipts[stop], error: errors[stop], busy: busy === stop,
    handIn: (answer: object) => void submit(stop, answer),
  };
}
