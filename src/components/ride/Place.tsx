import type { StopId } from "@/lib/ride";
import { Tiles } from "./Layers";
import { ART, LAG, SIGNS, box } from "./world";

/** One stop's piece of the road, standing still at the top of a page. */
export function Place({ stop, face }: { stop: Exclude<StopId, "start">; face?: (style: React.CSSProperties) => React.ReactNode }) {
  const [x, , w] = SIGNS[stop];
  const at = x + w / 2;
  const far = at - LAG.far * (at - 1300);
  const slide = (to: number) => ({ transform: `translateX(calc(50vw - var(--H) * ${to / 1000}))` });
  return (
    <div className="pp-place">
      <div className="lay" style={slide(far)}><Tiles layer="far" from={far - 2100} to={far + 2100} /></div>
      <div className="lay" style={slide(at)}><Tiles layer="near" from={at - 2100} to={at + 2100} />{face?.(box(SIGNS[stop]))}</div>
      <div className="lay front" style={slide(at)}><Tiles layer="front" from={at - 2100} to={at + 2100} /></div>
      {/* eslint-disable-next-line @next/next/no-img-element -- drawn at its own size */}
      <div className="jeep"><img src={ART.jeep} alt="" /><u /><u /></div>
    </div>
  );
}
