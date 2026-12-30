"use client";
import { useState } from "react";
import { motion } from "motion/react";
import { LINKS, linkBetween } from "@/lib/shift/data";
import { useJob } from "../context";
import { HandIn } from "../JobCard";

/** Real places at their real coordinates, and which side their name goes. */
const PLACES: Record<string, { at: [lon: number, lat: number]; side: "l" | "r"; dy?: number }> = {
  "Cebu City": { at: [123.9, 10.3], side: "r" },
  Danao: { at: [124.03, 10.52], side: "r" },
  Bogo: { at: [124.01, 11.05], side: "r", dy: 5 },
  Hagnaya: { at: [123.94, 11.12], side: "r", dy: -5 },
  "Santa Fe": { at: [123.8, 11.16], side: "l" },
  Camotes: { at: [124.33, 10.64], side: "r" },
  Toledo: { at: [123.64, 10.38], side: "l" },
  Carcar: { at: [123.64, 10.11], side: "r" },
  Argao: { at: [123.61, 9.88], side: "r" },
  Moalboal: { at: [123.4, 9.94], side: "l" },
  Oslob: { at: [123.43, 9.54], side: "r" },
};
const NAMES = Object.keys(PLACES);

const S = 214;
const px = ([lon, lat]: [number, number]): [number, number] => [
  Math.round((lon - 123.12) * S * 10) / 10,
  Math.round((11.36 - lat) * S * 10) / 10,
];
const poly = (pts: [number, number][]) => "M" + pts.map((p) => px(p).join(" ")).join("L") + "Z";
const CEBU = poly([
  [123.33, 9.42], [123.3, 9.53], [123.33, 9.68], [123.38, 9.82], [123.37, 9.94], [123.42, 10.06], [123.51, 10.12],
  [123.55, 10.22], [123.62, 10.38], [123.69, 10.5], [123.71, 10.58], [123.82, 10.73], [123.87, 10.84], [123.91, 11.08],
  [123.98, 11.2], [124.02, 11.28], [124.05, 11.16], [124.03, 11.05], [124.04, 10.86], [124.01, 10.72], [124.04, 10.55],
  [124.01, 10.41], [123.95, 10.34], [123.91, 10.28], [123.85, 10.24], [123.76, 10.2], [123.66, 10.1], [123.63, 10.01],
  [123.62, 9.87], [123.55, 9.76], [123.48, 9.62], [123.42, 9.5],
]);
const BANTAYAN = poly([[123.7, 11.13], [123.69, 11.24], [123.75, 11.29], [123.8, 11.24], [123.82, 11.15], [123.76, 11.12]]);
const CAMOTES = poly([[124.28, 10.62], [124.3, 10.68], [124.38, 10.7], [124.46, 10.69], [124.42, 10.63], [124.34, 10.6]]);
const MACTAN = poly([[123.95, 10.27], [123.98, 10.33], [124.04, 10.32], [124.02, 10.27], [123.97, 10.25]]);

const hm = (m: number) => `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m`;

const line = (path: string[]) => "M" + path.map((n) => px(PLACES[n].at).join(" ")).join("L");

export default function KomyutDemo() {
  const { job, receipt } = useJob("komyut-ta-bai");
  const { from, to, closed } = job;
  const [path, setPath] = useState([from]);
  const here = path[path.length - 1];
  const there = here === to;
  const shut = (a: string, b: string) => closed.includes(a) && closed.includes(b);
  const onward = there ? [] : LINKS.flatMap(([a, b, mode, min]) => {
    const next = a === here ? b : b === here ? a : "";
    return next && !path.includes(next) && !shut(a, b) ? [{ next, mode, min }] : [];
  });
  const legs = path.slice(1).map((n, i) => ({ to: n, mode: linkBetween(path[i], n)![2], min: linkBetween(path[i], n)![3] }));
  // The judge's route, until the visitor starts changing theirs.
  const best = receipt?.reveal?.kind === "route" && receipt.sent === JSON.stringify({ path }) ? receipt.reveal : undefined;
  const go = (n: string) => { if (onward.some((o) => o.next === n)) setPath([...path, n]); };

  return (
    <div className="d-komyut">
      <svg viewBox="2 0 314 424" className="cebu" aria-hidden="true">
        <path d={CEBU} className="land" /><path d={BANTAYAN} className="land" />
        <path d={CAMOTES} className="land" /><path d={MACTAN} className="land" />
        {LINKS.map(([a, b, mode]) => {
          const [x1, y1] = px(PLACES[a].at);
          const [x2, y2] = px(PLACES[b].at);
          const [mx, my] = [(x1 + x2) / 2, (y1 + y2) / 2];
          return (
            <g key={a + b}>
              <path d={`M${x1} ${y1}L${x2} ${y2}`} className={`link is-${mode}`} />
              {shut(a, b) && <path d={`M${mx - 7} ${my - 7}l14 14m0-14l-14 14`} className="shut" />}
            </g>
          );
        })}
        {best && <motion.path d={line(best.path)} className="best" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1, delay: best.settled.length * 0.12, ease: "easeInOut" }} />}
        {path.length > 1 && <motion.path key={path.length} d={line(path)} className="trip" initial={{ pathLength: 1 - 1 / path.length }} animate={{ pathLength: 1 }} transition={{ duration: 0.35 }} />}
        {NAMES.map((n) => {
          const [x, y] = px(PLACES[n].at);
          const order = best?.settled.indexOf(n) ?? -1;
          const next = onward.some((o) => o.next === n);
          return (
            <g key={n} className={`place${n === from || n === to ? " is-end" : ""}${next ? " is-next" : ""}`} onClick={() => go(n)}>
              <circle cx={x} cy={y} r="17" fill="transparent" />
              {order >= 0 && (
                <motion.circle cx={x} cy={y} r="13" className="ping" initial={{ scale: 0, opacity: 0.9 }} animate={{ scale: 1.5, opacity: 0 }} transition={{ duration: 0.7, delay: order * 0.12 }} />
              )}
              <circle cx={x} cy={y} r={n === here ? 8 : n === from || n === to || next ? 6 : 4} className="dot" />
              <text x={PLACES[n].side === "r" ? x + 10 : x - 10} y={y + 4 + (PLACES[n].dy ?? 0)} textAnchor={PLACES[n].side === "r" ? "start" : "end"}>{n}</text>
            </g>
          );
        })}
      </svg>
      <div className="plan">
        <p className="plan-ask">{there ? "Abot na!" : "Asa ta, Bai?"}</p>
        <ol className="legs" aria-label="Your trip">
          <li>Start in {from}</li>
          {legs.map((l) => <li key={l.to}><b>{l.mode}</b> to {l.to} <span>{l.min} min</span></li>)}
        </ol>
        {!there && (
          <div className="onward" role="group" aria-label={`Leaving ${here}`}>
            {onward.map((o) => <button key={o.next} className="chip" onClick={() => go(o.next)}>{o.mode} to {o.next}, {o.min} min</button>)}
            {onward.length === 0 && <p>Nowhere new to go from {here}.</p>}
          </div>
        )}
        <p className="plan-total">{hm(legs.reduce((t, l) => t + l.min, 0))}</p>
        <HandIn stop="komyut-ta-bai" answer={there ? { path } : undefined}
          extra={path.length > 1 && <button className="btn" onClick={() => setPath(path.slice(0, -1))}>Go back a stop</button>}>
          Hand in this trip
        </HandIn>
      </div>
    </div>
  );
}
