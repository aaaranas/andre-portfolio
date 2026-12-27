/**
 * When the ride runs sideways. Anything smaller, or a visitor who asked for
 * less motion, gets the same stops as an ordinary vertical page.
 * Shared by the pre-paint script in layout.tsx and Ride.tsx.
 */
export const RIDE_QUERY =
  "(min-width: 1080px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)";

/** The route, in order. `id` is the anchor, so every stop is a shareable link. */
export const STOPS = [
  { id: "sakay", name: "Sakay" },
  { id: "pitik", name: "Pitik" },
  { id: "frag-avenue", name: "Frag Avenue" },
  { id: "komyut-ta-bai", name: "Komyut" },
  { id: "irregskolar", name: "IrregSkolar" },
  { id: "iskoarena", name: "IskoArena" },
  { id: "san-bidet-cebu", name: "San Bidet" },
  { id: "side-streets", name: "Data + AI" },
  { id: "experience", name: "Trip log" },
  { id: "papers", name: "Papers" },
  { id: "contact", name: "Terminal" },
] as const;

export type StopId = (typeof STOPS)[number]["id"];

/** The stops with something to play. Playing one boards a passenger. */
export const PLAYABLE = [
  "pitik",
  "frag-avenue",
  "komyut-ta-bai",
  "irregskolar",
  "iskoarena",
  "san-bidet-cebu",
] as const satisfies readonly StopId[];
export type PlayableId = (typeof PLAYABLE)[number];
