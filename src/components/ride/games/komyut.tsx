"use client";
import { LINKS, linkBetween } from "@/lib/shift/data";
import { jobOf, revealed, useDaily, type Game, type Play } from "../jobs";
import { ART } from "../world";

type Point = [x: number, y: number];
/** Real places, projected onto the drawn map. North is to the right. */
const PLACES: Record<string, Point> = {
  "Cebu City": [504.4, 101.1], Danao: [630.7, 126.3], Bogo: [880.8, 27.6], Hagnaya: [903.9, -14.5], "Santa Fe": [898.1, -86.2],
  Camotes: [736.5, 247.9], Toledo: [500.8, -34.5], Carcar: [371.6, 9.7], Argao: [256.8, 33.2], Moalboal: [250.9, -77.9], Oslob: [65.3, 4],
};
const NAMES = Object.keys(PLACES);
const hm = (m: number) => `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m`;

type Next = { to: string; mode: string; min: number };
type ChartProps = {
  /** Lying down on a wall, or standing up on a phone. */
  wide: boolean;
  from: string; to: string; closed: string[];
  path: string[]; best?: string[]; next: Next[];
  onGo?: (to: string) => void;
};

/** Which side of its dot a name goes: nudge, and the text's anchor. */
function label(name: string, wide: boolean): [dx: number, dy: number, anchor: "start" | "middle" | "end"] {
  const south = PLACES[name][1] > 20;
  if (wide) return name === "Hagnaya" ? [14, 6, "start"] : [0, south ? 30 : -16, "middle"];
  if (name === "Hagnaya") return [-10, -20, "start"];
  if (name === "Camotes") return [0, 42, "middle"];
  return south ? [16, 7, "start"] : [-16, 7, "end"];
}

export function Chart({ wide, from, to, closed, path, best, next, onGo }: ChartProps) {
  const at = (n: string): Point => { const [x, y] = PLACES[n]; return wide ? [x, y] : [y, -x]; };
  const line = (stops: string[]) => "M" + stops.map((n) => at(n).join(" ")).join("L");
  const [a, b] = closed.map(at);
  const [mx, my] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  return (
    <svg className="chart" viewBox={wide ? "-60 -200 1130 500" : "-227 -1020 622 1108"} preserveAspectRatio="xMidYMid slice" role="group" aria-label={`Map of Cebu, north ${wide ? "to the right" : "up"}`}>
      <image href={ART.map} x="-90" y="-240" width="1190" height="650" transform={wide ? undefined : "rotate(-90)"} />
      {LINKS.map(([p, q, mode]) => <path key={p + q} className={mode === "ferry" ? "way is-ferry" : "way"} d={line([p, q])} />)}
      <path className="shut" d={`M${mx - 9} ${my - 9}l18 18m0-18l-18 18`} />
      {best && <path className="best" d={line(best)} />}
      {path.length > 1 && <><path className="trip" d={line(path)} /><path className="trip-in" d={line(path)} /></>}
      {NAMES.map((n) => {
        const [x, y] = at(n);
        const [dx, dy, anchor] = label(n, wide);
        const o = next.find((l) => l.to === n);
        const end = n === from || n === to;
        const go = o && onGo ? () => onGo(n) : undefined;
        return (
          <g key={n} className={`place${go ? " is-next" : ""}${end ? " is-end" : ""}`} data-place={n} onClick={go}
            {...(go && {
              role: "button", tabIndex: 0, "aria-label": `${o!.mode} to ${n}, ${o!.min} minutes`,
              onKeyDown: (e: React.KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } },
            })}>
            <circle className="reach" cx={x} cy={y} r="26" />
            <circle cx={x} cy={y} r={o || end || path.includes(n) ? 9 : 6} />
            <text x={x + dx} y={y + dy} textAnchor={anchor}>{n}{go && `, ${o!.min} min`}</text>
          </g>
        );
      })}
    </svg>
  );
}

export function useKomyut({ shift, wide }: Play): Game {
  const { job, receipt } = jobOf(shift, "komyut-ta-bai");
  const { from, to, closed } = job;
  const [path, setPath] = useDaily(shift.jobs.day, () => [from]);
  const here = path[path.length - 1];
  const there = here === to;
  const next = there ? [] : LINKS.flatMap(([a, b, mode, min]): Next[] => {
    const other = a === here ? b : b === here ? a : "";
    return other && !path.includes(other) && !(closed.includes(a) && closed.includes(b)) ? [{ to: other, mode, min }] : [];
  });
  const legs = path.slice(1).map((n, i) => linkBetween(path[i], n)!);
  const total = legs.reduce((t, l) => t + l[3], 0);
  const reveal = revealed(receipt, { path });

  return {
    answer: there ? { path } : undefined,
    hand: "Hand in the trip",
    extra: path.length > 1 && <button onClick={() => setPath(path.slice(0, -1))}>Back one stop</button>,
    status: path.length > 1
      ? <p aria-live="polite">{legs.map((l, i) => `${i ? "then " : ""}${l[2]} to ${path[i + 1]}`).join(", ")}. <b>{hm(total)}</b>{!there && next.length === 0 && ". Nowhere new to go from here."}</p>
      : <p className="fine">Rounded sample times. Coastline © OpenStreetMap contributors.</p>,
    poster: <Chart {...{ from, to, closed, path }} wide next={[]} />,
    board: <Chart {...{ wide, from, to, closed, path, next }} best={reveal?.kind === "route" ? reveal.path : undefined} onGo={(n) => setPath([...path, n])} />,
  };
}
