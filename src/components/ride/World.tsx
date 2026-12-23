"use client";
/**
 * Cebu, as a cut-paper backdrop.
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
      <path d={HILLS.back} fill="#5fa9a5" />
      <path d={HILLS.front} fill="#3c8a80" />
    </svg>
  );
});

/* ── the skyline ── */
const WALLS = ["#f7c9a0", "#f3a77c", "#e98a78", "#fbe0b5", "#b9d8d2", "#8fb9c9", "#d98ca0"];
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
      <path d="M50 340V214l64-46 64 46v126Z" fill="#c9b393" />
      <path d="M44 216 114 164l70 52Z" fill="#a98f6d" />
      <path d="M96 340v-46a18 18 0 0 1 36 0v46Z" fill="#6d5540" />
      <circle cx="114" cy="226" r="11" fill="#6d5540" />
      <path d="M4 340V150h46v190Z" fill="#bba384" />
      <path d="M2 150h50l-6-22H8Z M10 128h34v-20H10Z" fill="#c9b393" />
      <path d="M8 108q19-34 38 0Z" fill="#a8483a" />
      <path d="M27 88V66M20 73h14" stroke="#6d5540" strokeWidth="3" />
      <path d="M18 178h18v26H18ZM18 224h18v26H18Z" fill="#6d5540" />
    </g>
  );
}
function Bridge() {
  const pylon = (x: number) => (
    <g key={x} transform={`translate(${x} 0)`}>
      <path d="M-26 340-6 90h12l20 250h-11L6 240H-6l-9 100Z" fill="#f4f6f7" />
      <path d="M0 90V38M-14 56h28" stroke="#f4f6f7" strokeWidth="9" />
      {[30, 62, 94, 126, 158, 190].map((d, i) => (
        <path key={d} d={`M0 ${104 + i * 9}L${-d} 268M0 ${104 + i * 9}L${d} 268`} stroke="#fff" strokeWidth="1.500" opacity=".8" />
      ))}
    </g>
  );
  return (
    <g transform="translate(1180 0)">
      <rect y="286" width="780" height="60" fill="#2f8fb0" />
      <path d="M40 304h60M190 316h90M420 302h70M600 318h80" stroke="#bfe6ee" strokeWidth="3" />
      {[200, 580].map(pylon)}
      <path d="M-20 276Q390 252 800 276v10Q390 262-20 286Z" fill="#dfe5e8" />
    </g>
  );
}
function Cross() {
  return (
    <g transform="translate(2430 0)">
      <path d="M14 244h172v96H14Z" fill="#e8d3ac" />
      {[34, 84, 134].map((x) => <path key={x} d={`M${x} 340v-52a16 16 0 0 1 32 0v52Z`} fill="#7a5a43" />)}
      <path d="M100 340v-60M88 294h24" stroke="#3b2a20" strokeWidth="6" />
      <path d="M0 246 60 196h80l60 50Z" fill="#b5503c" />
      <path d="M60 196l14-22h52l14 22Z" fill="#c9604a" />
      <path d="M100 174v-22M92 160h16" stroke="#7a5a43" strokeWidth="4" />
    </g>
  );
}
function Temple() {
  const tier = (y: number, w: number) => (
    <g key={y}>
      <path d={`M${110 - w / 2} ${y}q14 0 20-20h${w - 40}q6 20 20 20l12-9q-6 24-26 24H${110 - w / 2 + 14}q-20 0-26-24Z`} fill="#1f8a63" />
      <path d={`M${110 - w / 2 + 22} ${y + 14}h${w - 44}v36h-${w - 44}Z`} fill="#d23a2c" />
    </g>
  );
  return (
    <g transform="translate(3170 0)">
      <path d="M10 340V300h200v40Z" fill="#efe3c8" />
      {tier(252, 190)}{tier(206, 140)}{tier(162, 92)}
      <path d="M110 144v-26" stroke="#ffc914" strokeWidth="6" strokeLinecap="round" />
    </g>
  );
}
function Fuente() {
  return (
    <g transform="translate(4110 0)">
      <g stroke="#e9fbff" strokeWidth="5" fill="none" strokeLinecap="round" opacity=".9">
        <path d="M100 300V214M100 224q-34-26-52 60M100 224q34-26 52 60M100 246q-60-24-76 54M100 246q60-24 76 54" />
      </g>
      <path d="M10 306h180l-14 34H24Z" fill="#d9c7a5" /><path d="M58 290h84l-10 18H68Z" fill="#c7b28c" />
    </g>
  );
}

const Skyline = memo(function Skyline() {
  return (
    <svg viewBox="0 0 5200 340" className="w-city">
      {CITY.map((b) => (
        <g key={b.x} transform={`translate(${b.x} ${340 - b.h})`}>
          <rect width={b.w} height={b.h} fill={b.fill} />
          <rect width={b.w} height="5" fill="#14213d" opacity=".25" />
          <path d={win(b.dim)} fill="#14213d" opacity=".28" />
          <path d={win(b.lit)} fill="#14213d" opacity=".28" />
        </g>
      ))}
      <Bridge /><Basilica /><Cross /><Temple /><Fuente />
    </svg>
  );
});

/* ── what stands along the road: one tile, repeated for as long as the route is ── */
export const TILE = 1800;
function Palm({ x, h, lean }: { x: number; h: number; lean: number }) {
  return (
    <g transform={`translate(${x} 420)`}>
      <path d={`M-5 0Q${lean * 0.2} ${-h / 2} ${lean - 3} ${-h}h7Q${lean * 0.3 + 10} ${-h / 2} 7 0Z`} fill="#8a6242" />
      <g transform={`translate(${lean} ${-h})`} fill="#1f7f55">
        {[-165, -130, -95, -60, -20, 15].map((a, i) => (
          <path key={a} d="M0 0q34-20 78 6q-40-6-78 2Z" transform={`rotate(${a})`} fill={i % 2 ? "#1f7f55" : "#2b9a68"} />
        ))}
        <circle r="6" cx="-4" cy="5" fill="#a8743a" /><circle r="6" cx="7" cy="7" fill="#8f5f2c" />
      </g>
    </g>
  );
}
function Pole({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 0)`} fill="#5d5a63">
      <rect x="-5" y="20" width="10" height="400" />
      <rect x="-40" y="42" width="80" height="7" /><rect x="-30" y="66" width="60" height="6" />
      <rect x="10" y="84" width="22" height="34" rx="4" fill="#7c7a85" />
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
      <Palm x={330} h={210} lean={26} /><Palm x={392} h={160} lean={-22} />
      <Palm x={1390} h={240} lean={-30} />
      {/* sari-sari store */}
      <g transform="translate(900 270)">
        <rect width="210" height="150" fill="#e9b872" />
        <rect x="16" y="48" width="126" height="62" fill="#3b2d3a" />
        {[24, 40, 56, 72, 88, 104, 120].map((x, i) => (
          <path key={x} d={`M${x} 50v${14 + (i % 3) * 7}h10V50Z`} fill={["#e23b2e", "#ffc914", "#2bb3c0", "#fff"][i % 4]} />
        ))}
        <path d="M16 78h126M16 94h126" stroke="#e9b872" strokeWidth="2" />
        <rect x="156" y="52" width="40" height="98" fill="#8a4b32" />
        <path d="M-14 48 6 8h198l20 40Z" fill="#1f8a63" />
        <path d="M20 48 32 8h24l-6 40ZM80 48l4-40h24v40ZM138 48 134 8h24l10 40Z" fill="#f7f3e6" />
        <rect x="34" y="-20" width="140" height="26" rx="2" fill="#e23b2e" />
        <text x="104" y="-1.500" textAnchor="middle" className="jeep-sign" fontSize="15" fill="#fff">SARI-SARI</text>
      </g>
      <path d={wires(-450, 150) + wires(150, 750) + wires(750, 1350) + wires(1350, 1950)} stroke="#33313a" strokeWidth="2" fill="none" />
      <Pole x={150} /><Pole x={750} /><Pole x={1350} />
      <path d="M560 420q4-46 40-44 14-26 44-10 34-8 40 26 20 4 18 28Z" fill="#2b9a68" />
      <path d="M1540 420q4-46 40-44 14-26 44-10 34-8 40 26 20 4 18 28Z" fill="#1f7f55" />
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
    <path d="M20 78a24 24 0 0 1 4-47 40 40 0 0 1 74-12 32 32 0 0 1 52 12 26 26 0 0 1 40 14 18 18 0 0 1 26 33Z" fill="#fff" />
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
  const sunX = useTransform(progress, [0, 0.74], ["8vw", "82vw"]);
  const sunY = useTransform(progress, [0, 0.36, 0.74], ["46vh", "9vh", "66vh"]);
  const sunFill = useTransform(progress, [0, 0.2, 0.55, 0.72], ["#ff6b4a", "#fff3b0", "#ffe27a", "#ff4d3d"]);
  const moonY = useTransform(progress, [0.76, 0.95], ["60vh", "11vh"]);

  return (
    <motion.div className="world" style={{ backgroundImage: sky }} aria-hidden="true">
      <motion.div style={{ opacity: night }}><Stars /></motion.div>
      <motion.div className="w-sun" style={{ x: sunX, y: sunY, backgroundColor: sunFill }} />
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
