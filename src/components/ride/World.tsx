"use client";
/**
 * Cebu, as a two-plate print: flat colour, then the ink outline a little off
 * register (see Print), under one dot screen.
 *
 * Three layers move at different fractions of the jeepney's distance. They are
 * drawn once from a seeded generator (so server and client agree) and only
 * ever translated; dusk and night are a single tinted sheet over the top plus
 * an opacity on the lit windows, so no path is repainted while driving.
 */
import { memo } from "react";
import { motion, useTransform, type MotionValue } from "motion/react";
import { SHEET, SKY_LOW, SKY_TOP, T } from "./sky";

function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}
const r1 = (n: number) => Math.round(n * 10) / 10;

/** Colour plate, then the same shapes as an ink line (.w-line in ride.css). */
const Print = ({ children }: { children: React.ReactNode }) => (
  <><g transform="translate(5 4)">{children}</g><g className="w-line">{children}</g></>
);

/* ── the hills behind the city ── */
const HILLS = (() => {
  const rand = rng(77);
  const ridge = (base: number, amp: number, step: number) => {
    let d = `M0 300V${base}`;
    for (let x = 0; x < 3600; x += step) {
      const y = base - rand() * amp;
      d += `Q${x + step / 2} ${r1(y - amp * 0.5)} ${x + step} ${r1(base - rand() * amp * 0.4)}`;
    }
    return d + "V300Z";
  };
  return { back: ridge(170, 110, 300), front: ridge(225, 70, 200) };
})();

const Hills = memo(function Hills() {
  return (
    <svg viewBox="0 0 3600 300" className="w-hills" preserveAspectRatio="none">
      <defs>
        <pattern id="w-hatch" width="36" height="9" patternUnits="userSpaceOnUse"><path d="M0 4.500q9-4 18 0t18 0" stroke="#0d3b32" strokeWidth="1.200" fill="none" /></pattern>
      </defs>
      <path d={HILLS.back} fill="#8fd0bc" /><path d={HILLS.back} fill="none" stroke="#0d3b32" strokeWidth="1.500" transform="translate(-6 -4)" />
      <path d={HILLS.front} fill="#4fae95" /><path d={HILLS.front} fill="url(#w-hatch)" opacity=".5" />
      <path d={HILLS.front} fill="none" stroke="#0d3b32" strokeWidth="1.800" transform="translate(-6 -4)" />
    </svg>
  );
});

/* ── the skyline ── */
const WALLS = ["#ffb3ab", "#ff8a8f", "#ffc46b", "#fff0ea", "#a9dcc6", "#ffd9d3", "#6cc0a6"];
type Block = { x: number; w: number; h: number; fill: string; lit: [number, number][]; dim: [number, number][] };
const CITY: Block[] = (() => {
  const rand = rng(1521);
  const out: Block[] = [];
  let x = 0;
  while (x < 5200) {
    // Leave gaps where the landmarks stand.
    const gap = LANDMARKS().find(([from, to]) => x >= from && x < to);
    if (gap) { x = gap[1]; continue; }
    const w = 46 + Math.floor(rand() * 58);
    const h = 60 + Math.floor(rand() * rand() * 210);
    const lit: [number, number][] = [];
    const dim: [number, number][] = [];
    for (let wx = 9; wx < w - 13; wx += 15)
      for (let wy = 12; wy < h - 12; wy += 20) (rand() > 0.45 ? lit : dim).push([wx, wy]);
    out.push({ x, w, h, fill: WALLS[Math.floor(rand() * WALLS.length)], lit, dim });
    x += w + (rand() > 0.75 ? 18 : 2);
  }
  return out;
})();
function LANDMARKS(): [number, number][] {
  return [[560, 800], [1180, 1960], [2420, 2640], [3160, 3400], [4100, 4320]];
}
const win = (pts: [number, number][]) => pts.map(([a, b]) => `M${a} ${b}h7v10h-7Z`).join("");

function Basilica() {
  return (
    <g transform="translate(570 0)">
      <path d="M50 340V214l64-46 64 46v126Z" fill="#ffd9b8" />
      <path d="M44 216 114 164l70 52Z" fill="#ffb27a" />
      <path d="M96 340v-46a18 18 0 0 1 36 0v46Z" fill="#0d3b32" />
      <circle cx="114" cy="226" r="11" fill="#0d3b32" />
      <path d="M4 340V150h46v190Z" fill="#ffc79c" />
      <path d="M2 150h50l-6-22H8Z M10 128h34v-20H10Z" fill="#ffd9b8" />
      <path d="M8 108q19-34 38 0Z" fill="#e8344f" />
      <path d="M27 88V66M20 73h14" stroke="#0d3b32" strokeWidth="3" />
      <path d="M18 178h18v26H18ZM18 224h18v26H18Z" fill="#0d3b32" />
    </g>
  );
}
function Bridge() {
  const pylon = (x: number) => (
    <g key={x} transform={`translate(${x} 0)`}>
      <path d="M-26 340-6 90h12l20 250h-11L6 240H-6l-9 100Z" fill="#fff4f0" />
      <path d="M0 90V38M-14 56h28" stroke="#fff4f0" strokeWidth="9" />
      {[30, 62, 94, 126, 158, 190].map((d, i) => (
        <path key={d} d={`M0 ${104 + i * 9}L${-d} 268M0 ${104 + i * 9}L${d} 268`} stroke="#fff" strokeWidth="1.500" opacity=".8" />
      ))}
    </g>
  );
  return (
    <g transform="translate(1180 0)">
      <rect y="286" width="780" height="60" fill="#5fc4b4" />
      <path d="M40 304h60M190 316h90M420 302h70M600 318h80" stroke="#fff4f0" strokeWidth="3" />
      {[200, 580].map(pylon)}
      <path d="M-20 276Q390 252 800 276v10Q390 262-20 286Z" fill="#ffd9d3" />
    </g>
  );
}
function Cross() {
  return (
    <g transform="translate(2430 0)">
      <path d="M14 244h172v96H14Z" fill="#fff0ea" />
      {[34, 84, 134].map((x) => <path key={x} d={`M${x} 340v-52a16 16 0 0 1 32 0v52Z`} fill="#0d3b32" />)}
      <path d="M100 340v-60M88 294h24" stroke="#0d3b32" strokeWidth="6" />
      <path d="M0 246 60 196h80l60 50Z" fill="#ff7d86" />
      <path d="M60 196l14-22h52l14 22Z" fill="#ff5a6e" />
      <path d="M100 174v-22M92 160h16" stroke="#0d3b32" strokeWidth="4" />
    </g>
  );
}
function Temple() {
  const tier = (y: number, w: number) => (
    <g key={y}>
      <path d={`M${110 - w / 2} ${y}q14 0 20-20h${w - 40}q6 20 20 20l12-9q-6 24-26 24H${110 - w / 2 + 14}q-20 0-26-24Z`} fill="#1f9a78" />
      <path d={`M${110 - w / 2 + 22} ${y + 14}h${w - 44}v36h-${w - 44}Z`} fill="#ff5a6e" />
    </g>
  );
  return (
    <g transform="translate(3170 0)">
      <path d="M10 340V300h200v40Z" fill="#fff0ea" />
      {tier(252, 190)}{tier(206, 140)}{tier(162, 92)}
      <path d="M110 144v-26" stroke="#ffa91f" strokeWidth="6" strokeLinecap="round" />
    </g>
  );
}
function Fuente() {
  return (
    <g transform="translate(4110 0)">
      <g stroke="#e9fbff" strokeWidth="5" fill="none" strokeLinecap="round" opacity=".9">
        <path d="M100 300V214M100 224q-34-26-52 60M100 224q34-26 52 60M100 246q-60-24-76 54M100 246q60-24 76 54" />
      </g>
      <path d="M10 306h180l-14 34H24Z" fill="#ffc4bf" /><path d="M58 290h84l-10 18H68Z" fill="#ff9aa0" />
    </g>
  );
}

const Skyline = memo(function Skyline() {
  return (
    <svg viewBox="0 0 5200 340" className="w-city">
      {CITY.map((b) => (
        <g key={b.x} transform={`translate(${b.x} ${340 - b.h})`}>
          <rect x="4" y="3" width={b.w} height={b.h} fill={b.fill} />
          <path d={`M0 ${b.h}V0H${b.w}V${b.h}`} fill="none" stroke="#0d3b32" strokeWidth="1.600" />
          <path d={win(b.dim)} fill="#0d3b32" opacity=".8" />
          <path d={win(b.lit)} fill="none" stroke="#0d3b32" strokeWidth="1.300" />
        </g>
      ))}
      <Print><Bridge /><Basilica /><Cross /><Temple /><Fuente /></Print>
    </svg>
  );
});

/* ── what stands along the road: one tile, repeated for as long as the route is ── */
export const TILE = 1800;
function Palm({ x, h, lean }: { x: number; h: number; lean: number }) {
  return (
    <g transform={`translate(${x} 420)`}>
      <path d={`M-5 0Q${lean * 0.2} ${-h / 2} ${lean - 3} ${-h}h7Q${lean * 0.3 + 10} ${-h / 2} 7 0Z`} fill="#ffb27a" />
      <g transform={`translate(${lean} ${-h})`} fill="#1f9a78">
        {[-165, -130, -95, -60, -20, 15].map((a, i) => (
          <path key={a} d="M0 0q34-20 78 6q-40-6-78 2Z" transform={`rotate(${a})`} fill={i % 2 ? "#1f9a78" : "#4fbf9d"} />
        ))}
        <circle r="6" cx="-4" cy="5" fill="#ffa91f" /><circle r="6" cx="7" cy="7" fill="#e8344f" />
      </g>
    </g>
  );
}
function Pole({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 0)`} fill="#2f6a5c">
      <rect x="-5" y="20" width="10" height="400" />
      <rect x="-40" y="42" width="80" height="7" /><rect x="-30" y="66" width="60" height="6" />
      <rect x="10" y="84" width="22" height="34" rx="4" fill="#ff8a8f" />
    </g>
  );
}
const wires = (from: number, to: number) => {
  const m = (from + to) / 2;
  return [[42, 40], [42, 62], [48, 78], [66, 52], [68, 96], [84, 70], [88, 118]]
    .map(([y, sag]) => `M${from} ${y}Q${m} ${y + sag} ${to} ${y}`).join("");
};
const RoadsideTile = memo(function RoadsideTile() {
  return (
    <svg viewBox={`0 0 ${TILE} 420`} width={TILE} height="420" className="w-tile">
      <Print>
      <Palm x={330} h={210} lean={26} /><Palm x={392} h={160} lean={-22} />
      <Palm x={1390} h={240} lean={-30} />
      {/* sari-sari store */}
      <g transform="translate(900 270)">
        <rect width="210" height="150" fill="#ffc4bf" />
        <rect x="16" y="48" width="126" height="62" fill="#0d3b32" />
        {[24, 40, 56, 72, 88, 104, 120].map((x, i) => (
          <path key={x} d={`M${x} 50v${14 + (i % 3) * 7}h10V50Z`} fill={["#ff5a6e", "#ffa91f", "#7fd8b0", "#fff"][i % 4]} />
        ))}
        <path d="M16 78h126M16 94h126" stroke="#ffc4bf" strokeWidth="2" />
        <rect x="156" y="52" width="40" height="98" fill="#ffa91f" />
        <path d="M-14 48 6 8h198l20 40Z" fill="#1f9a78" />
        <path d="M20 48 32 8h24l-6 40ZM80 48l4-40h24v40ZM138 48 134 8h24l10 40Z" fill="#fff4f0" />
        <rect x="34" y="-22" width="140" height="28" fill="#fff4f0" />
        <text x="104" y="-1.500" textAnchor="middle" className="jeep-sign" fontSize="20" fill="#0d3b32">Sari-sari</text>
      </g>
      </Print>
      <path d={wires(-450, 150) + wires(150, 750) + wires(750, 1350) + wires(1350, 1950)} stroke="#0d3b32" strokeWidth="2" fill="none" />
      <Print>
      <Pole x={150} /><Pole x={750} /><Pole x={1350} />
      <path d="M560 420q4-46 40-44 14-26 44-10 34-8 40 26 20 4 18 28Z" fill="#4fbf9d" />
      <path d="M1540 420q4-46 40-44 14-26 44-10 34-8 40 26 20 4 18 28Z" fill="#1f9a78" />
      </Print>
    </svg>
  );
});

/** The same windows again, in lamp-yellow, above the night sheet. */
const Lamps = memo(function Lamps() {
  return (
    <svg viewBox="0 0 5200 340" className="w-city">
      {CITY.map((b) => (
        <path key={b.x} transform={`translate(${b.x} ${340 - b.h})`} d={win(b.lit)} fill="#ffd76a" />
      ))}
      <path d="M1180 270Q1570 250 1980 272" stroke="#ffd76a" strokeWidth="5" strokeDasharray="1 24" strokeLinecap="round" fill="none" />
    </svg>
  );
});

/** Street lamps on the poles; the road shader puts the light on the ground. */
const StreetLamps = memo(function StreetLamps() {
  return (
    <svg viewBox={`0 0 ${TILE} 420`} width={TILE} height="420" className="w-tile">
      <defs>
        <radialGradient id="w-glow"><stop offset="0" stopColor="#ffdc9a" stopOpacity=".9" /><stop offset=".25" stopColor="#ffb14d" stopOpacity=".35" /><stop offset="1" stopColor="#ffb14d" stopOpacity="0" /></radialGradient>
        <linearGradient id="w-fall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffb14d" stopOpacity=".3" /><stop offset="1" stopColor="#ffb14d" stopOpacity=".04" /></linearGradient>
      </defs>
      {[150, 750, 1350].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <path d="M-46 150-150 420H120L-24 150Z" fill="url(#w-fall)" />
          <circle cx="-35" cy="146" r="78" fill="url(#w-glow)" />
          <path d="M-4 132Q-20 128-32 138" stroke="#8a8794" strokeWidth="4" fill="none" />
          <path d="M-48 146q13-14 26 0Z" fill="#fff0c4" />
        </g>
      ))}
    </svg>
  );
});

const Stars = memo(function Stars() {
  const rand = rng(42);
  return (
    <svg className="w-stars" viewBox="0 0 1000 420" preserveAspectRatio="xMidYMin slice">
      {Array.from({ length: 90 }, (_, i) => (
        <circle key={i} cx={r1(rand() * 1000)} cy={r1(rand() * 400)} r={r1(0.5 + rand() * 1.1)} fill="#fff" />
      ))}
    </svg>
  );
});

const Cloud = ({ className }: { className: string }) => (
  <svg viewBox="0 0 240 80" className={`w-cloud ${className}`}>
    <path d="M20 78a24 24 0 0 1 4-47 40 40 0 0 1 74-12 32 32 0 0 1 52 12 26 26 0 0 1 40 14 18 18 0 0 1 26 33Z" fill="#fff4f0" />
    <path d="M14 34a24 24 0 0 1 4-7 40 40 0 0 1 74-12 32 32 0 0 1 52 12 26 26 0 0 1 40 14 18 18 0 0 1 26 33M20 74h186M34 66h150M60 58h70M150 58h28" fill="none" stroke="#0d3b32" strokeWidth="1.600" strokeLinecap="round" />
  </svg>
);

/** The sun on the peso, more or less: a disc and eight bundles of three rays. */
const Sun = () => (
  <svg viewBox="-100 -100 200 200" width="100%" height="100%" fill="currentColor">
    <circle r="50" /><circle cx="-4" cy="-3" r="50" fill="none" stroke="#0d3b32" strokeWidth="1.800" />
    {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
      <path key={a} transform={`rotate(${a})`} d="M-4-60 0-96 4-60ZM-15-58-17-82-9-60ZM15-58 17-82 9-60Z" />
    ))}
  </svg>
);

export default function World({
  progress,
  distance,
}: {
  progress: MotionValue<number>;
  /** Pixels driven so far. */
  distance: MotionValue<number>;
}) {
  const top = useTransform(progress, T, SKY_TOP);
  const low = useTransform(progress, T, SKY_LOW);
  const sky = useTransform(() => `linear-gradient(${top.get()}, ${low.get()} 78%)`);
  const sheet = useTransform(progress, T, SHEET);
  const night = useTransform(progress, [0.68, 0.84], [0, 1]);
  const hills = useTransform(distance, (d) => -d * 0.05);
  const city = useTransform(distance, (d) => -d * 0.17);
  const roadside = useTransform(distance, (d) => -(d % TILE));
  const clouds = useTransform(distance, (d) => -d * 0.03);
  const cloudFade = useTransform(progress, [0.6, 0.8], [0.9, 0.12]);
  const sunX = useTransform(progress, [0, 0.74], ["70vw", "6vw"]);
  const sunY = useTransform(progress, [0, 0.36, 0.74], ["31vh", "9vh", "66vh"]);
  const sunFill = useTransform(progress, [0, 0.2, 0.55, 0.72], ["#ff5a6e", "#ffb84a", "#ffa91f", "#ffe3dd"]);
  const moonY = useTransform(progress, [0.76, 0.95], ["60vh", "11vh"]);

  return (
    <motion.div className="world" style={{ backgroundImage: sky }} aria-hidden="true">
      <motion.div style={{ opacity: night }}><Stars /></motion.div>
      <motion.div className="w-sun" style={{ x: sunX, y: sunY, color: sunFill }}><Sun /></motion.div>
      <motion.div className="w-moon" style={{ y: moonY, opacity: night }} />
      <motion.div style={{ x: clouds, opacity: cloudFade }}>
        <Cloud className="is-a" /><Cloud className="is-b" /><Cloud className="is-c" /><Cloud className="is-d" />
      </motion.div>
      <motion.div className="w-layer" style={{ x: hills }}><Hills /></motion.div>
      <motion.div className="w-layer" style={{ x: city }}><Skyline /></motion.div>
      <motion.div className="w-layer w-roadside" style={{ x: roadside }}><RoadsideTile /><RoadsideTile /><RoadsideTile /></motion.div>
      <motion.div className="w-sheet" style={{ backgroundColor: sheet }} />
      <motion.div className="w-layer" style={{ x: city, opacity: night }}><Lamps /></motion.div>
      <motion.div className="w-layer w-roadside" style={{ x: roadside, opacity: night }}><StreetLamps /><StreetLamps /><StreetLamps /></motion.div>
    </motion.div>
  );
}
