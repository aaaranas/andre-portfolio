"use client";
/**
 * The jeepney, drawn side-on and facing right.
 *
 * Wheels, chassis and passengers are separate groups so each can be driven by
 * its own motion value: wheels turn by distance travelled, the chassis pitches
 * on a spring fed by scroll velocity, and passengers drop into a window each
 * time a stop's demo is played.
 */
import { AnimatePresence, motion, type MotionValue } from "motion/react";
import { PLAYABLE, type PlayableId } from "@/lib/ride";

const INK = "#14213d";
const CHROME = "#dfe7ee";
const WINDOWS = [44, 87, 130, 173, 216, 259];

/** One rider per project, recognisable by what they brought along. */
const RIDERS: Record<PlayableId, { skin: string; shirt: string; prop: React.ReactNode }> = {
  pitik: { skin: "#c98a5b", shirt: "#e23b2e",
    prop: <g><rect x="6" y="17" width="19" height="12" rx="2" fill={INK} /><circle cx="15.5" cy="23" r="4" fill="#8fe0ee" /></g> },
  "frag-avenue": { skin: "#e0a878", shirt: "#7c2454",
    prop: <g><rect x="21" y="18" width="10" height="12" rx="2" fill="#ffb3c9" /><rect x="24" y="13" width="4" height="5" fill="#ffc914" /></g> },
  "komyut-ta-bai": { skin: "#a9693f", shirt: "#1450d2",
    prop: <path d="M27 31c-6-8-7-10-7-13a7 7 0 0 1 14 0c0 3-1 5-7 13Z" fill="#e23b2e" stroke="#fff" /> },
  irregskolar: { skin: "#c98a5b", shirt: "#0f6b45",
    prop: <g><path d="M2 5 16-1l14 6-14 6Z" fill={INK} /><path d="M28 5v9" stroke="#ffc914" strokeWidth="2" /></g> },
  "san-bidet-cebu": { skin: "#e0a878", shirt: "#18a6b8",
    prop: <g stroke="#dff6fa" strokeWidth="3" fill="none"><path d="M24 32V20l7-4" /><path d="M33 13l4-3M34 17h5" strokeWidth="1.6" /></g> },
  dugos: { skin: "#a9693f", shirt: "#26262b",
    prop: <g><rect x="16" y="19" width="19" height="12" rx="1.5" fill="#0000aa" stroke={CHROME} /><path d="M19 23h7M19 27h4" stroke="#fff" strokeWidth="1.6" /></g> },
};

function Wheel({ cx, spin }: { cx: number; spin: MotionValue<number> }) {
  return (
    <g transform={`translate(${cx} 184)`}>
      <circle r="29" fill="#1b1d25" />
      <motion.g style={{ rotate: spin, transformOrigin: "50% 50%", transformBox: "fill-box" }}>
        {/* symmetric, so the box this turns in is centred on the axle */}
        <circle r="18" fill={CHROME} stroke="#8b97a5" strokeWidth="2" />
        {[0, 72, 144, 216, 288].map((a) => (
          <path key={a} d="M0-5V-15" stroke="#e23b2e" strokeWidth="6" strokeLinecap="round" transform={`rotate(${a})`} />
        ))}
        <circle r="5.5" fill="#ffc914" stroke={INK} strokeWidth="1.5" />
      </motion.g>
    </g>
  );
}

export default function Jeep({
  spin,
  pitch,
  bounce,
  lights,
  aboard,
}: {
  spin: MotionValue<number>;
  pitch: MotionValue<number>;
  bounce: MotionValue<number>;
  lights: MotionValue<number>;
  aboard: readonly PlayableId[];
}) {
  return (
    <svg viewBox="0 0 520 216" className="jeep-svg" aria-hidden="true">
      <defs>
        <linearGradient id="j-chrome" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".45" stopColor="#b9c6d2" />
          <stop offset=".55" stopColor="#7f8e9d" />
          <stop offset="1" stopColor="#eef4f8" />
        </linearGradient>
        <linearGradient id="j-beam" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff2b0" stopOpacity=".85" />
          <stop offset="1" stopColor="#fff2b0" stopOpacity="0" />
        </linearGradient>
        {WINDOWS.map((x, i) => (
          <clipPath id={`j-win-${i}`} key={x}><rect x={x} y="52" width="38" height="46" /></clipPath>
        ))}
      </defs>

      <ellipse cx="238" cy="212" rx="232" ry="4" fill={INK} opacity=".35" />

      <motion.g style={{ rotate: pitch, y: bounce, transformOrigin: "45% 85%", transformBox: "view-box" }}>
        <motion.path d="M466 138 760 92v124H466Z" fill="url(#j-beam)" style={{ opacity: lights }} />

        {/* cabin, seen through the windows */}
        <path d="M30 48H346l24 58H30Z" fill="#33405f" />
        <path d="M36 92H300" stroke="#8d2b26" strokeWidth="12" />
        {WINDOWS.map((x, i) => {
          const id = PLAYABLE[i];
          const r = RIDERS[id];
          return (
            <g key={id} clipPath={`url(#j-win-${i})`}>
              <AnimatePresence>
                {aboard.includes(id) && (
                  <motion.g
                    initial={{ y: 60 }}
                    animate={{ y: 0 }}
                    transition={{ type: "spring", stiffness: 260, damping: 13 }}
                  >
                    <g transform={`translate(${x + 1} 58)`}>
                      <rect x="3" y="26" width="28" height="26" rx="9" fill={r.shirt} />
                      <circle cx="16" cy="15" r="10.5" fill={r.skin} />
                      <path d="M5.500 14a10.500 10.500 0 0 1 21 0c-6-1-9-4-10-6-3 4-7 6-11 6Z" fill="#1d1512" />
                      <circle cx="19" cy="16" r="1.300" fill="#1d1512" />
                      <path d="M17 20.500q3 2 5-.5" stroke="#1d1512" strokeWidth="1.300" fill="none" strokeLinecap="round" />
                      {r.prop}
                    </g>
                  </motion.g>
                )}
              </AnimatePresence>
            </g>
          );
        })}
        {/* the driver */}
        <g transform="translate(308 58)">
          <rect x="0" y="26" width="28" height="26" rx="9" fill="#ffc914" />
          <circle cx="15" cy="15" r="10.500" fill="#b87848" />
          <path d="M3 13q11-15 23 0l9 1-1 3H4Z" fill="#e23b2e" />
          <circle cx="20" cy="17.500" r="1.300" fill="#1d1512" />
          <path d="M22 36 40 32" stroke="#b87848" strokeWidth="6" strokeLinecap="round" />
        </g>
        <path d="M344 78 352 104" stroke={INK} strokeWidth="4" strokeLinecap="round" />

        {/* pillars and windscreen */}
        {[28, 82, 125, 168, 211, 254, 297].map((x) => (
          <rect key={x} x={x} y="48" width="5" height="54" fill="url(#j-chrome)" />
        ))}
        <path d="M344 48 372 106" stroke="url(#j-chrome)" strokeWidth="6" />

        {/* roof, rack and route board */}
        <path d="M14 50q-2-14 12-14H340q16 0 20 14Z" fill="#e23b2e" stroke={INK} strokeWidth="2.500" />
        <path d="M22 43H346" stroke="#ffc914" strokeWidth="4" />
        <g stroke="url(#j-chrome)" strokeWidth="3" fill="none"><path d="M36 35V22H70M36 28H70" /></g>
        <rect x="70" y="9" width="244" height="26" rx="3" fill="#ffc914" stroke={INK} strokeWidth="2.500" />
        <text x="80" y="28.500" className="jeep-sign" fontSize="17" fill="#c4231b">32A</text>
        <text x="121" y="28" className="jeep-sign" fontSize="13.500" fill={INK}>LAHUG–PRODUCTION</text>

        {/* body */}
        <path d="M20 102H372L462 116q8 2 8 12v46H20Z" fill="#1450d2" stroke={INK} strokeWidth="2.500" />
        <path d="M21 103H372L461 117q4 1 6 5l-95-5H21Z" fill="url(#j-chrome)" />
        <path d="M21 152H140q26 0 38-13t38-13H469v13H222q-18 0-30 13t-36 13H21Z" fill="#ffc914" />
        <path d="M21 165H156q28 0 40-13t30-13H469v8H232q-20 0-32 13t-42 13H21Z" fill="#e23b2e" />
        <text x="152" y="146" className="jeep-sign" fontSize="29" fill="#fff" stroke={INK} strokeWidth="5" paintOrder="stroke">ANDRE</text>
        <g fill="#fff" transform="translate(48 -2)"><path d="m250 127 3 7 8 .6-6 5 2 7.600-7-4-7 4 2-7.600-6-5 8-.6Z" /><path d="m276 129 2.500 6 6.500.5-5 4 1.600 6.500-5.600-3.500-5.600 3.500 1.600-6.500-5-4 6.500-.5Z" /></g>

        {/* hood ornaments: the horse is not optional */}
        <g fill="url(#j-chrome)" stroke={INK} strokeWidth="1.600" strokeLinejoin="round">
          <path d="M404 107c1-7 6-10 12-11l5-9 2-7 5 4 7 6-2 4-6-1c1 6-1 9-2 15l-3 1-1-7-8 1-3 5Z" />
        </g>
        <path d="M388 105V60" stroke="url(#j-chrome)" strokeWidth="2.500" />
        <motion.path
          d="M388 60h-24l6 6-6 6h24Z" fill="#ffc914" stroke={INK} strokeWidth="1.500"
          animate={{ skewY: [0, 7, -4, 0] }} transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
          style={{ transformOrigin: "100% 50%" }}
        />

        {/* nose */}
        <rect x="462" y="124" width="12" height="44" rx="3" fill="url(#j-chrome)" stroke={INK} strokeWidth="2" />
        <path d="M463 133h10M463 141h10M463 149h10M463 157h10" stroke={INK} strokeWidth="1.500" />
        <circle cx="455" cy="136" r="10" fill="url(#j-chrome)" stroke={INK} strokeWidth="2" />
        <circle cx="457" cy="136" r="6" fill="#fff6c9" />
        <rect x="440" y="168" width="46" height="9" rx="4" fill="url(#j-chrome)" stroke={INK} strokeWidth="2" />
        <rect x="4" y="166" width="30" height="8" rx="3" fill="url(#j-chrome)" stroke={INK} strokeWidth="2" />
        <rect x="18" y="122" width="8" height="14" rx="2" fill="#ff6a4d" stroke={INK} strokeWidth="1.500" />

        {/* wheel arches */}
        <path d="M66 176a36 36 0 0 1 72 0Z M362 176a36 36 0 0 1 72 0Z" fill={INK} />
        <path d="M64 175a38 38 0 0 1 76 0M360 175a38 38 0 0 1 76 0" fill="none" stroke="url(#j-chrome)" strokeWidth="5" />
      </motion.g>

      <Wheel cx={102} spin={spin} />
      <Wheel cx={398} spin={spin} />
    </svg>
  );
}
