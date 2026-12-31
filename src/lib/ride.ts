/**
 * Three ways to show the same road, picked by the window. Shared by the
 * pre-paint script in layout.tsx and Ride.tsx.
 *   ride    scrolling drives: the road slides past and each stop's words with it
 *   wide    there is room to play the jobs on the signs, instead of in a sheet
 *   neither very short windows and reduced motion get an ordinary page of stops
 */
export const RIDE_QUERY = "(min-height: 460px) and (prefers-reduced-motion: no-preference)";
export const WIDE_QUERY = "(min-width: 900px) and (min-height: 600px) and (min-aspect-ratio: 11/10) and (prefers-reduced-motion: no-preference)";

/** The route, in order. `id` is the anchor, so every stop is a shareable link. */
export const STOPS = [
  { id: "start", name: "Andre" },
  { id: "pitik", name: "Pitik" },
  { id: "frag-avenue", name: "Frag Avenue" },
  { id: "komyut-ta-bai", name: "Komyut ta Bai" },
  { id: "irregskolar", name: "IrregSkolar" },
  { id: "iskoarena", name: "IskoArena" },
  { id: "san-bidet-cebu", name: "San Bidet" },
  { id: "data", name: "Data + AI" },
  { id: "experience", name: "Experience" },
  { id: "papers", name: "Papers" },
  { id: "contact", name: "Contact" },
] as const;

export type StopId = (typeof STOPS)[number]["id"];

/** The stops with a job to do. */
export const PLAYABLE = [
  "pitik",
  "frag-avenue",
  "komyut-ta-bai",
  "irregskolar",
  "iskoarena",
  "san-bidet-cebu",
] as const satisfies readonly StopId[];
export type PlayableId = (typeof PLAYABLE)[number];
