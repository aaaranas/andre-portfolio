/**
 * Where everything stands on the road. Distances are in thousandths of the
 * picture's height, so a place is the same number on every screen. The art is
 * drawn by art/world.cjs, which uses the same numbers.
 */
import far0 from "@/art/far0.webp";
import far1 from "@/art/far1.webp";
import far2 from "@/art/far2.webp";
import far3 from "@/art/far3.webp";
import far4 from "@/art/far4.webp";
import far5 from "@/art/far5.webp";
import far6 from "@/art/far6.webp";
import far7 from "@/art/far7.webp";
import near0 from "@/art/near0.webp";
import near1 from "@/art/near1.webp";
import near2 from "@/art/near2.webp";
import near3 from "@/art/near3.webp";
import near4 from "@/art/near4.webp";
import near5 from "@/art/near5.webp";
import near6 from "@/art/near6.webp";
import near7 from "@/art/near7.webp";
import near8 from "@/art/near8.webp";
import front0 from "@/art/front0.webp";
import front1 from "@/art/front1.webp";
import front2 from "@/art/front2.webp";
import front3 from "@/art/front3.webp";
import front4 from "@/art/front4.webp";
import front5 from "@/art/front5.webp";
import front6 from "@/art/front6.webp";
import front7 from "@/art/front7.webp";
import front8 from "@/art/front8.webp";
import jeep from "@/art/jeep.webp";
import map from "@/art/map.webp";
import tiles from "@/art/tiles.webp";
import grime from "@/art/grime.webp";
import pitik from "@/art/shot-pitik.webp";
import frag from "@/art/shot-frag.webp";
import komyut from "@/art/shot-komyut.webp";
import irreg from "@/art/shot-irreg.webp";
import isko from "@/art/shot-isko.webp";
import type { StopId } from "@/lib/ride";

/** The one-file build inlines images as text; Next hands over an object. */
export const url = (image: { src: string } | string) => (typeof image === "string" ? image : image.src);

export const ART = { jeep: url(jeep), map: url(map), tiles: url(tiles), grime: url(grime), sky: url(far0), bridge: url(near0) };

export const LENGTH = 41400;
export const TILE = 4800;
/** How much slower than the road the mountains and the big name go by. */
export const LAG = { far: 0.09, name: 0.045, near: 0, front: 0 };
export type Layer = "far" | "near" | "front";
export const LAYERS: Record<Layer, { width: number; tiles: string[] }> = {
  far: { width: 38400, tiles: [far0, far1, far2, far3, far4, far5, far6, far7].map(url) },
  near: { width: LENGTH, tiles: [near0, near1, near2, near3, near4, near5, near6, near7, near8].map(url) },
  front: { width: LENGTH, tiles: [front0, front1, front2, front3, front4, front5, front6, front7, front8].map(url) },
};

export type Box = readonly [x: number, y: number, w: number, h: number];
/** The face of each stop's sign. */
export const SIGNS: Record<Exclude<StopId, "start">, Box> = {
  pitik: [10650, 110, 1442, 660],
  "frag-avenue": [13330, 160, 1198, 620],
  "komyut-ta-bai": [17250, 160, 1537, 680],
  irregskolar: [22150, 170, 1259, 640],
  iskoarena: [24750, 120, 1259, 640],
  "san-bidet-cebu": [28350, 180, 1420, 640],
  data: [30950, 140, 1520, 680],
  experience: [33900, 150, 1500, 640],
  papers: [36450, 190, 1350, 634],
  contact: [39240, 160, 1320, 650],
};
/** Komyut's app hangs on a sign of its own, next to the map. */
export const KOMYUT_APP: Box = [15900, 200, 1143, 600];
export const SHOTS: Partial<Record<StopId, string>> = {
  pitik: url(pitik), "frag-avenue": url(frag), "komyut-ta-bai": url(komyut), irregskolar: url(irreg), iskoarena: url(isko),
};
/** It is dark between these two, and the words under the road turn dark with it. */
export const NIGHT = [15000, 35900] as const;

export const box = ([x, y, w, h]: Box): React.CSSProperties => ({
  left: `calc(var(--H) * ${x / 1000})`, top: `${y / 10}%`, width: `calc(var(--H) * ${w / 1000})`, height: `${h / 10}%`,
});
