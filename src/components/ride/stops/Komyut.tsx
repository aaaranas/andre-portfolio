"use client";
import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { useRide } from "../context";

type Mode = "bus" | "v-hire" | "ferry";
/** Real places at their real coordinates; travel times are rounded for the demo. */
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
const LINKS: [string, string, Mode, number][] = [
  ["Cebu City", "Danao", "bus", 75],
  ["Danao", "Bogo", "bus", 110],
  ["Cebu City", "Hagnaya", "v-hire", 190],
  ["Bogo", "Hagnaya", "bus", 25],
  ["Hagnaya", "Santa Fe", "ferry", 80],
  ["Danao", "Camotes", "ferry", 130],
  ["Cebu City", "Toledo", "v-hire", 90],
  ["Cebu City", "Carcar", "bus", 80],
  ["Toledo", "Carcar", "bus", 85],
  ["Carcar", "Argao", "bus", 50],
  ["Carcar", "Moalboal", "bus", 95],
  ["Argao", "Oslob", "bus", 85],
  ["Moalboal", "Oslob", "bus", 100],
];
const NAMES = Object.keys(PLACES);

type Leg = { from: string; to: string; mode: Mode; min: number };

/** Dijkstra. Returns the legs, plus the order in which places were settled. */
function plan(from: string, to: string): { legs: Leg[]; settled: string[]; total: number } {
  const dist = new Map<string, number>([[from, 0]]);
  const via = new Map<string, Leg>();
  const settled: string[] = [];
  for (;;) {
    let here: string | undefined;
    for (const [n, d] of dist)
      if (!settled.includes(n) && (here === undefined || d < dist.get(here)!)) here = n;
    if (here === undefined) break;
    settled.push(here);
    if (here === to) break;
    for (const [a, b, mode, min] of LINKS) {
      const next = a === here ? b : b === here ? a : undefined;
      if (!next || settled.includes(next)) continue;
      const d = dist.get(here)! + min;
      if (d < (dist.get(next) ?? Infinity)) {
        dist.set(next, d);
        via.set(next, { from: here, to: next, mode, min });
      }
    }
  }
  const legs: Leg[] = [];
  for (let n = to; n !== from; ) {
    const leg = via.get(n);
    if (!leg) break;
    legs.unshift(leg);
    n = leg.from;
  }
  return { legs, settled, total: dist.get(to) ?? 0 };
}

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

export default function KomyutDemo() {
  const [from, setFrom] = useState("Argao");
  const [to, setTo] = useState("Santa Fe");
  const [next, setNext] = useState<"from" | "to">("from");
  const { board } = useRide();
  const trip = useMemo(() => plan(from, to), [from, to]);

  const choose = (which: "from" | "to", name: string) => {
    // Picking the place already at the other end swaps the trip around.
    if (which === "from") { if (name === to) setTo(from); setFrom(name); }
    else { if (name === from) setFrom(to); setTo(name); }
    setNext(which === "from" ? "to" : "from");
    board("komyut-ta-bai");
  };
  const route = trip.legs.length
    ? "M" + [trip.legs[0].from, ...trip.legs.map((l) => l.to)].map((n) => px(PLACES[n].at).join(" ")).join("L")
    : "";

  return (
    <div className="d-komyut">
      <svg viewBox="2 0 314 424" className="cebu" aria-hidden="true">
        <path d={CEBU} className="land" /><path d={BANTAYAN} className="land" />
        <path d={CAMOTES} className="land" /><path d={MACTAN} className="land" />
        {LINKS.map(([a, b, mode]) => {
          const [x1, y1] = px(PLACES[a].at);
          const [x2, y2] = px(PLACES[b].at);
          return <path key={a + b} d={`M${x1} ${y1}L${x2} ${y2}`} className={`link is-${mode}`} />;
        })}
        <motion.path
          key={from + to} d={route} className="trip"
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
          transition={{ duration: 0.35 + trip.legs.length * 0.22, delay: trip.settled.length * 0.06, ease: "easeInOut" }}
        />
        {NAMES.map((n) => {
          const [x, y] = px(PLACES[n].at);
          const order = trip.settled.indexOf(n);
          const end = n === from || n === to;
          return (
            <g key={n} className={`place${end ? " is-end" : ""}`} onClick={() => choose(next, n)}>
              <circle cx={x} cy={y} r="17" fill="transparent" />
              {order >= 0 && (
                <motion.circle
                  key={from + to} cx={x} cy={y} r="13" className="ping"
                  initial={{ scale: 0, opacity: 0.9 }} animate={{ scale: 1.5, opacity: 0 }}
                  transition={{ duration: 0.6, delay: order * 0.06 }}
                />
              )}
              <circle cx={x} cy={y} r={end ? 6.5 : 4} className="dot" />
              <text x={PLACES[n].side === "r" ? x + 10 : x - 10} y={y + 4 + (PLACES[n].dy ?? 0)} textAnchor={PLACES[n].side === "r" ? "start" : "end"}>{n}</text>
            </g>
          );
        })}
      </svg>
      <div className="plan">
        <p className="plan-ask">Asa ta, Bai?</p>
        {(["from", "to"] as const).map((w) => (
          <label key={w}>
            <span>{w === "from" ? "From" : "To"}</span>
            <select value={w === "from" ? from : to} onChange={(e) => choose(w, e.target.value)}>
              {NAMES.map((n) => <option key={n}>{n}</option>)}
            </select>
          </label>
        ))}
        <ol className="legs" aria-live="polite">
          {trip.legs.map((l, i) => (
            <motion.li key={from + to + l.to} initial={{ x: 24, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.25 + i * 0.12 }}>
              <b>{l.mode}</b> to {l.to} <span>{l.min} min</span>
            </motion.li>
          ))}
        </ol>
        <p className="plan-total">{hm(trip.total)}</p>
        <p className="demo-note">Dijkstra, run in your browser: {trip.settled.length} of {NAMES.length} places checked. Rounded sample times.</p>
      </div>
    </div>
  );
}
