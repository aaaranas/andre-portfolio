"use client";
import { createContext, useContext } from "react";
import type { PlayableId } from "@/lib/ride";

export type RideState = {
  aboard: readonly PlayableId[];
  /** Call when a visitor plays a stop's demo. Repeat calls are ignored. */
  board: (id: PlayableId) => void;
  goTo: (id: string) => void;
};

export const RideContext = createContext<RideState>({
  aboard: [],
  board: () => {},
  goTo: () => {},
});
export const useRide = () => useContext(RideContext);
