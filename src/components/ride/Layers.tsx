import { memo } from "react";
import { LAYERS, TILE, type Layer } from "./world";

/** One layer's pictures. Only those near the start arrive with a `src`; the ride hands out the rest as it gets close. */
export const Tiles = memo(function Tiles({ layer, from = 0, to = 3200 }: { layer: Layer; from?: number; to?: number }) {
  const { width, tiles } = LAYERS[layer];
  return tiles.map((src, i) => {
    const w = Math.min(TILE, width - i * TILE);
    return (
      // eslint-disable-next-line @next/next/no-img-element -- already the right size, and moved by hand
      <img key={i} alt="" data-src={src} data-at={i * TILE} src={i * TILE < to && i * TILE + w > from ? src : undefined}
        style={{ left: `calc(var(--H) * ${(i * TILE) / 1000})`, width: `calc(var(--H) * ${(w + 2) / 1000})` }} />
    );
  });
});
