"use client";
/**
 * The jeepney, drawn side-on and facing right.
 *
 * Wheels, chassis and passengers are separate groups so each can be driven by
 * its own motion value: wheels turn by distance travelled, the chassis pitches
 * on a spring fed by scroll velocity, and passengers drop into a window each
 * time a stop's demo is played.
 *
 * Paint and chrome are mirrors, so they are drawn as what they reflect: the
 * sky of the moment above a hard horizon, the road below it, and a strip of
 * skyline, poles and street lamps sliding back as the ground goes by. The sky
 * colours reach the gradients as CSS variables on the <svg>.
 */
import { AnimatePresence, motion, useTransform, type MotionValue } from "motion/react";
import { PLAYABLE, type PlayableId } from "@/lib/ride";
import { SKY_LOW, SKY_TOP, T } from "./sky";

const INK = "#14213d";
const EDGE = "#0a1330";
const WINDOWS = [44, 87, 130, 173, 216, 259];
const PILLARS = [28, 82, 125, 168, 211, 254, 297];

/* ── shapes that are both filled and used as masks ── */
const BODY = "M20 102H372L462 116q8 2 8 12v46H20Z";
const BELT = "M20.500 103H372L461 117q5 1 7 6l-96-7H20.500Z";
const ROOF = "M14 50q-2-14 12-14H340q16 0 20 14Z";
const SKIRT = "M21 167.500H469V174H21Z";
const REAR_BUMPER = "M7 166H31a3 3 0 0 1 3 3v2a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-2a3 3 0 0 1 3-3Z";
const NOSE = "M465 124h6a3 3 0 0 1 3 3v38a3 3 0 0 1-3 3h-6a3 3 0 0 1-3-3v-38a3 3 0 0 1 3-3Z";
const FRONT_BUMPER = "M444 168h38a4 4 0 0 1 4 4v1a4 4 0 0 1-4 4h-38a4 4 0 0 1-4-4v-1a4 4 0 0 1 4-4Z";
const HORSE = "M404 107c1-7 6-10 12-11l5-9 2-7 5 4 7 6-2 4-6-1c1 6-1 9-2 15l-3 1-1-7-8 1-3 5Z";

/** One period of the reflected street, in the drawing's own units. */
const STREET = 420;
const SKYLINE = "M0 139V126h22v-7h16v10h20v-14h24v9h18v15h30v-10h26v-12h15v15h28v-6h20v13h34v-17h22v8h19v-13h17v18h32v-8h25v11h28v-14h24v12Z";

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
};

function Wheel({ cx, spin, night }: { cx: number; spin: MotionValue<number>; night: MotionValue<number> }) {
  return (
    <g transform={`translate(${cx} 184)`}>
      <circle r="29" fill="url(#j-tyre)" />
      <circle r="27.200" fill="none" stroke="#4a4e58" strokeWidth=".7" opacity=".7" />
      <circle r="21.500" fill="none" stroke="#0a0b0f" strokeWidth="2.500" />
      <motion.g style={{ rotate: spin, transformOrigin: "50% 50%", transformBox: "fill-box" }}>
        {/* symmetric, so the box this turns in is centred on the axle */}
        <circle r="18.500" fill="#59636f" />
        {[0, 72, 144, 216, 288].map((a) => (
          <g key={a} transform={`rotate(${a})`}>
            <path d="M-4.500-4-6-16.500Q0-19 6-16.500L4.500-4Z" fill="#c4261b" />
            <path d="M-3-5-4-16" stroke="#ff8d78" strokeWidth="1.200" opacity=".8" />
            <circle cx="0" cy="-8" r="1.100" fill="#e9eef3" transform="rotate(36)" />
          </g>
        ))}
      </motion.g>
      {/* the light stays put while the wheel turns under it */}
      <circle r="18.500" fill="none" stroke="url(#j-chrome)" strokeWidth="3.200" />
      <circle r="16.800" fill="url(#j-dish)" />
      <circle r="6" fill="url(#j-cap)" stroke="#5b3d06" strokeWidth=".8" />
      <ellipse cx="-1.800" cy="-2.400" rx="2" ry="1.200" fill="#fff" opacity=".9" />
      <path d="M-24.500-9A26 26 0 0 1 9-24.400" fill="none" stroke="var(--sky-low)" strokeWidth="2" strokeLinecap="round" opacity=".28" />
      <motion.circle r="29" fill={EDGE} style={{ opacity: night }} />
    </g>
  );
}

/** What the street looks like in a car door. `lamps` is the after-dark version. */
function Street({ lamps = false }: { lamps?: boolean }) {
  return (
    <>
      {[-1, 0, 1, 2].map((n) => (
        <g key={n} transform={`translate(${n * STREET} 0)`}>
          {lamps ? (
            <>
              {[70, 280].map((x) => (
                <g key={x}>
                  <rect x={x - 34} y="30" width="68" height="146" fill="url(#j-lamp)" />
                  <rect x={x - 4} y="30" width="8" height="146" fill="url(#j-lamp)" />
                </g>
              ))}
              <path d="M12 131h3v3h-3ZM46 124h3v4h-3ZM98 129h4v3h-4ZM128 133h3v3h-3ZM176 122h3v4h-3ZM206 130h3v3h-3ZM232 126h4v3h-4ZM318 124h3v4h-3ZM352 131h4v3h-4ZM392 127h3v4h-3Z" fill="#ffd98a" opacity=".75" />
            </>
          ) : (
            <>
              {/* soft-edged by stacking: an SVG blur would be redone every frame */}
              {[9, 6, 3, 0].map((w) => <path key={w} d={SKYLINE} fill={EDGE} stroke={EDGE} strokeWidth={w} strokeLinejoin="round" opacity=".055" />)}
              <path d="M66 30h5v109h-5ZM276 30h5v109h-5Z" fill={EDGE} opacity=".16" />
              <ellipse cx="170" cy="115" rx="58" ry="4.500" fill="#fff" opacity=".34" />
              <ellipse cx="372" cy="111" rx="40" ry="3.500" fill="#fff" opacity=".28" />
              <path d="M112 30h26l-16 146H96ZM330 30h12l-16 146h-12Z" fill="#fff" opacity=".10" />
            </>
          )}
        </g>
      ))}
    </>
  );
}

export default function Jeep({
  spin,
  pitch,
  bounce,
  lights,
  progress,
  ground,
  aboard,
}: {
  spin: MotionValue<number>;
  pitch: MotionValue<number>;
  bounce: MotionValue<number>;
  lights: MotionValue<number>;
  progress: MotionValue<number>;
  /** Pixels of road covered, the jeepney's own movement included. */
  ground: MotionValue<number>;
  aboard: readonly PlayableId[];
}) {
  const skyTop = useTransform(progress, T, SKY_TOP);
  const skyLow = useTransform(progress, T, SKY_LOW);
  // A door panel is nearly flat; chrome trim is curved, so its picture is squeezed and quicker.
  const inPaint = useTransform(ground, (g) => -((g * 0.34) % STREET));
  const inChrome = useTransform(ground, (g) => -((g * 0.62) % STREET));
  const day = useTransform(lights, (n) => 1 - n);
  const dark = useTransform(lights, (n) => n * 0.4);
  const wheelDark = useTransform(lights, (n) => n * 0.32);
  // The sun crosses the sky ahead of the jeepney, and its glint crosses the metal.
  const glintX = useTransform(progress, [0, 0.74], [60, 440]);
  const glint = useTransform(progress, [0, 0.3, 0.7, 0.78], [0.95, 0.75, 1, 0]);
  const softGlint = useTransform(glint, (g) => g * 0.6);
  const cabinGlow = useTransform(lights, (n) => n * 0.3);
  const vars = { "--sky-top": skyTop, "--sky-low": skyLow } as Record<string, MotionValue<string>>;

  return (
    <motion.svg viewBox="0 0 520 216" className="jeep-svg" aria-hidden="true" style={vars}>
      <defs>
        {/* chrome: sky, blown-out horizon, black tree line, road */}
        <linearGradient id="j-chrome" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f4f8fb" />
          <stop offset=".14" style={{ stopColor: "var(--sky-top)" }} />
          <stop offset=".38" style={{ stopColor: "var(--sky-low)" }} />
          <stop offset=".47" stopColor="#ffffff" />
          <stop offset=".52" stopColor="#1c2230" />
          <stop offset=".64" stopColor="#4c5058" />
          <stop offset=".86" stopColor="#b9b6b0" />
          <stop offset="1" stopColor="#3b3f48" />
        </linearGradient>
        <linearGradient id="j-post" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#2a303c" />
          <stop offset=".25" style={{ stopColor: "var(--sky-low)" }} />
          <stop offset=".42" stopColor="#ffffff" />
          <stop offset=".62" stopColor="#6d7682" />
          <stop offset=".8" stopColor="#20242e" />
          <stop offset="1" stopColor="#9aa4ae" />
        </linearGradient>
        {/* clear coat: laid over whatever colour is underneath */}
        <linearGradient id="j-coat" x1="0" y1="102" x2="0" y2="174" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopOpacity=".42" style={{ stopColor: "var(--sky-low)" }} />
          <stop offset=".2" stopOpacity=".26" style={{ stopColor: "var(--sky-low)" }} />
          <stop offset=".49" stopOpacity=".12" style={{ stopColor: "var(--sky-low)" }} />
          <stop offset=".515" stopColor={EDGE} stopOpacity=".30" />
          <stop offset=".72" stopColor={EDGE} stopOpacity=".12" />
          <stop offset=".88" stopColor={EDGE} stopOpacity=".34" />
          <stop offset="1" stopColor="#05081a" stopOpacity=".72" />
        </linearGradient>
        <linearGradient id="j-roof" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd9cc" />
          <stop offset=".16" stopColor="#f2513f" />
          <stop offset=".6" stopColor="#c4261b" />
          <stop offset="1" stopColor="#6e100d" />
        </linearGradient>
        <linearGradient id="j-sign" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe27a" /><stop offset=".5" stopColor="#ffc914" /><stop offset="1" stopColor="#d99a00" />
        </linearGradient>
        <linearGradient id="j-letter" x1="0" y1="124" x2="0" y2="147" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffffff" /><stop offset=".6" stopColor="#ffffff" /><stop offset=".64" stopColor="#d3dae4" /><stop offset="1" stopColor="#f4f6fa" />
        </linearGradient>
        <linearGradient id="j-cabin" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#10141f" /><stop offset=".55" stopColor="#28304a" /><stop offset="1" stopColor="#141928" />
        </linearGradient>
        <linearGradient id="j-seat" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c0463c" /><stop offset=".35" stopColor="#8d2b26" /><stop offset="1" stopColor="#3f1213" />
        </linearGradient>
        <linearGradient id="j-beam" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff2b0" stopOpacity=".6" />
          <stop offset=".35" stopColor="#fff2b0" stopOpacity=".16" />
          <stop offset="1" stopColor="#fff2b0" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="j-lamp" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffb14d" stopOpacity="0" /><stop offset=".5" stopColor="#ffcf86" stopOpacity=".62" /><stop offset="1" stopColor="#ffb14d" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="j-tyre">
          <stop offset=".62" stopColor="#0d0e12" /><stop offset=".78" stopColor="#2c2e35" /><stop offset=".9" stopColor="#1b1c22" /><stop offset="1" stopColor="#08090c" />
        </radialGradient>
        <linearGradient id="j-dish" x1=".2" y1="0" x2=".8" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".42" /><stop offset=".42" stopColor="#fff" stopOpacity="0" /><stop offset=".62" stopColor="#05081a" stopOpacity=".1" /><stop offset="1" stopColor="#05081a" stopOpacity=".55" />
        </linearGradient>
        <radialGradient id="j-cap" cx=".36" cy=".3" r=".8">
          <stop offset="0" stopColor="#fff3bf" /><stop offset=".45" stopColor="#f0b210" /><stop offset="1" stopColor="#7a4c02" />
        </radialGradient>
        <radialGradient id="j-lens" cx=".42" cy=".36" r=".75">
          <stop offset="0" stopColor="#ffffff" /><stop offset=".45" stopColor="#dfe9ee" /><stop offset=".8" stopColor="#8d9aa5" /><stop offset="1" stopColor="#3f4854" />
        </radialGradient>
        <radialGradient id="j-bloom">
          <stop offset="0" stopColor="#fffbe6" /><stop offset=".16" stopColor="#fff0b8" stopOpacity=".85" /><stop offset=".45" stopColor="#ffdf8a" stopOpacity=".22" /><stop offset="1" stopColor="#ffdf8a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="j-tail">
          <stop offset="0" stopColor="#ffd0c4" /><stop offset=".2" stopColor="#ff4a30" stopOpacity=".8" /><stop offset="1" stopColor="#ff2a14" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="j-glint">
          <stop offset="0" stopColor="#fff" /><stop offset=".25" stopColor="#fff" stopOpacity=".55" /><stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <clipPath id="j-body"><path d={BODY} /></clipPath>
        <clipPath id="j-roofline"><path d={ROOF} /></clipPath>
        <clipPath id="j-metal">
          {[BELT, SKIRT, REAR_BUMPER, NOSE, FRONT_BUMPER, HORSE].map((d) => <path key={d} d={d} />)}
          {PILLARS.map((x) => <rect key={x} x={x} y="48" width="5" height="54" />)}
        </clipPath>
        {WINDOWS.map((x, i) => (
          <clipPath id={`j-win-${i}`} key={x}><rect x={x} y="52" width="38" height="46" /></clipPath>
        ))}
      </defs>

      <ellipse className="jeep-shadow" cx="238" cy="212" rx="232" ry="4" fill={INK} opacity=".35" />

      <motion.g style={{ rotate: pitch, y: bounce, transformOrigin: "45% 85%", transformBox: "view-box" }}>
        <motion.path d="M464 131 760 96V206L464 142Z" fill="url(#j-beam)" style={{ opacity: lights }} />

        {/* cabin, seen through the open windows: far side, bench, and the lights jeepneys run at night */}
        <path d="M30 48H346l24 58H30Z" fill="url(#j-cabin)" />
        {WINDOWS.map((x) => <rect key={x} x={x + 6} y="57" width="30" height="25" rx="2" fill="var(--sky-low)" opacity=".34" />)}
        <motion.path d="M30 48H346l24 58H30Z" fill="#ff5fa8" style={{ opacity: cabinGlow }} />
        <motion.path d="M34 53H338" stroke="#ffe0f0" strokeWidth="2.500" strokeDasharray="14 6" style={{ opacity: lights }} />
        <rect x="34" y="86" width="268" height="16" rx="3" fill="url(#j-seat)" />
        <path d="M36 87.500H300" stroke="#ff9a88" strokeWidth="1" opacity=".5" />
        {PLAYABLE.map((id, i) => {
          const x = WINDOWS[i];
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
        <path d="M344 78 352 104" stroke="#0b0e16" strokeWidth="4" strokeLinecap="round" />

        <path d="M30 48H346l4 9H30Z" fill="#05081a" opacity=".45" />
        <motion.path d="M30 48H346l24 58H30Z" fill="#140a2c" style={{ opacity: dark }} />

        {/* pillars and windscreen */}
        {PILLARS.map((x) => <rect key={x} x={x} y="48" width="5" height="54" fill="url(#j-post)" />)}
        <path d="M348 50 373 104" stroke="var(--sky-low)" strokeWidth="5" opacity=".45" />
        <path d="M344 48 372 106" stroke="#1d222d" strokeWidth="6.500" />
        <path d="M343.500 48 371.500 106" stroke="#dfe7ee" strokeWidth="2.400" />

        {/* roof, rack and route board */}
        <g fill="none" stroke="#20242e" strokeWidth="4"><path d="M36 36V22H70M36 29H70M52 36V22" /></g>
        <g fill="none" stroke="#e8eef3" strokeWidth="1.600"><path d="M35.500 36V21.500H70M36 28.500H70M51.500 36V22" /></g>
        <path d={ROOF} fill="url(#j-roof)" stroke="#3d0807" strokeWidth="1.200" />
        <path d="M20 45.500H350" stroke="#ffc914" strokeWidth="3" /><path d="M20 44.400H349" stroke="#fff3b8" strokeWidth=".8" />
        <g clipPath="url(#j-roofline)">
          <motion.rect x="10" y="34" width="356" height="18" fill="#0a0f2c" style={{ opacity: dark }} />
          <motion.g style={{ x: inPaint, opacity: lights }}><Street lamps /></motion.g>
          <motion.ellipse cx="0" cy="38.500" rx="70" ry="3" fill="url(#j-glint)" style={{ x: glintX, opacity: glint }} />
        </g>
        <rect x="70" y="9" width="244" height="26" rx="3" fill="url(#j-sign)" stroke="#2b2205" strokeWidth="1.600" />
        <rect x="72" y="11" width="240" height="22" rx="2" fill="none" stroke="#fff3b8" strokeWidth=".8" opacity=".8" />
        <text x="80" y="28.500" className="jeep-sign" fontSize="17" fill="#c4231b">12K</text>
        <text x="121" y="28" className="jeep-sign" fontSize="13.500" fill={INK}>LAHUG–PRODUCTION</text>

        {/* body: enamel, a clear coat with the street in it, lettering, then night */}
        <g clipPath="url(#j-body)">
          <path d={BODY} fill="#1147cf" />
          <path d="M21 152H140q26 0 38-13t38-13H469v13H222q-18 0-30 13t-36 13H21Z" fill="#ffc914" />
          <path d="M21 165H156q28 0 40-13t30-13H469v8H232q-20 0-32 13t-42 13H21Z" fill="#dc2f22" />
          <path d="M21 151.500H140q26 0 38-13t38-13H469" fill="none" stroke="#fff" strokeWidth="1" opacity=".8" />

          {/* panel gaps, each with a lit lip, and a row of rivets */}
          {[92, 262, 372].map((x) => (
            <g key={x}><path d={`M${x} 117V174`} stroke={EDGE} strokeWidth="1.300" opacity=".75" /><path d={`M${x + 1.300} 117V174`} stroke="#fff" strokeWidth=".7" opacity=".4" /></g>
          ))}
          <path d="M27 121.500H366" stroke={EDGE} strokeWidth="1.700" strokeLinecap="round" strokeDasharray="0 9" opacity=".6" />
          <path d="M27 121H366" stroke="#fff" strokeWidth=".9" strokeLinecap="round" strokeDasharray="0 9" opacity=".9" />
          {[384, 392, 400, 408].map((x) => <path key={x} d={`M${x} 126v9`} stroke={EDGE} strokeWidth="2.600" strokeLinecap="round" opacity=".7" />)}

          <rect x="20" y="100" width="452" height="76" fill="url(#j-coat)" />
          <motion.g style={{ x: inPaint, opacity: day }}><Street /></motion.g>
          <text x="153.500" y="148" className="jeep-sign" fontSize="29" fill={EDGE} stroke={EDGE} strokeWidth="5" opacity=".45">ANDRE</text>
          <text x="152" y="146" className="jeep-sign" fontSize="29" fill="url(#j-letter)" stroke={EDGE} strokeWidth="4.500" paintOrder="stroke">ANDRE</text>
          <g fill="#fff" stroke={EDGE} strokeWidth=".8" transform="translate(48 -2)"><path d="m250 127 3 7 8 .6-6 5 2 7.600-7-4-7 4 2-7.600-6-5 8-.6Z" /><path d="m276 129 2.500 6 6.500.5-5 4 1.600 6.500-5.600-3.500-5.600 3.500 1.600-6.500-5-4 6.500-.5Z" /></g>
          <motion.rect x="20" y="100" width="452" height="76" fill="#0a0f2c" style={{ opacity: dark }} />
          <motion.g style={{ x: inPaint, opacity: lights }}><Street lamps /></motion.g>
          <motion.ellipse cx="0" cy="121" rx="64" ry="9" fill="url(#j-glint)" style={{ x: glintX, opacity: softGlint }} />
        </g>
        <path d={BODY} fill="none" stroke={EDGE} strokeWidth="1.300" />

        {/* bright work */}
        <path d={BELT} fill="url(#j-chrome)" />
        <path d={SKIRT} fill="url(#j-chrome)" />
        <g fill="url(#j-chrome)" stroke={EDGE} strokeWidth=".9" strokeLinejoin="round"><path d={REAR_BUMPER} /><path d={NOSE} /><path d={HORSE} /></g>
        <path d="M463.500 131h9M463.500 137h9M463.500 143h9M463.500 149h9M463.500 155h9M463.500 161h9" stroke="#0b0e16" strokeWidth="2" />
        <path d="M388 105V60" stroke="#20242e" strokeWidth="2.600" /><path d="M387.600 105V60" stroke="#e8eef3" strokeWidth="1" />
        <motion.path
          d="M388 60h-24l6 6-6 6h24Z" fill="url(#j-sign)" stroke="#5b3d06" strokeWidth=".8"
          animate={{ skewY: [0, 7, -4, 0] }} transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
          style={{ transformOrigin: "100% 50%" }}
        />
        {/* mirror */}
        <path d="M362 92 380 86" stroke="#aab4be" strokeWidth="2" /><rect x="377" y="77" width="6" height="15" rx="2.500" fill="url(#j-post)" stroke={EDGE} strokeWidth=".8" />

        {/* lamps */}
        <circle cx="455" cy="136" r="10.500" fill="url(#j-chrome)" stroke={EDGE} strokeWidth=".9" />
        <circle cx="455.500" cy="136" r="7.600" fill="url(#j-lens)" stroke="#2a303c" strokeWidth=".8" />
        <path d="M451 130v12M455.500 129v14M460 130v12" stroke="#7d8a96" strokeWidth=".6" opacity=".7" />
        <path d="M446.500 130.500a10 10 0 0 1 18 0" stroke="#e8eef3" strokeWidth="1.800" strokeLinecap="round" fill="none" />
        <rect x="18" y="122" width="8" height="14" rx="2" fill="#c5281a" stroke={EDGE} strokeWidth=".9" />
        <path d="M20 124.500v9" stroke="#ffb3a4" strokeWidth="1.400" strokeLinecap="round" />

        {/* wheel arches: a lit lip around a deep hole */}
        <path d="M66 176a36 36 0 0 1 72 0Z M362 176a36 36 0 0 1 72 0Z" fill="#04060d" />
        <path d="M64 175a38 38 0 0 1 76 0M360 175a38 38 0 0 1 76 0" fill="none" stroke={EDGE} strokeWidth="6.500" />
        <path d="M64 175a38 38 0 0 1 76 0M360 175a38 38 0 0 1 76 0" fill="none" stroke="url(#j-chrome)" strokeWidth="4.600" />
        <path d={FRONT_BUMPER} fill="url(#j-chrome)" stroke={EDGE} strokeWidth=".9" />

        {/* the street again, in the metal */}
        <g clipPath="url(#j-metal)">
          <motion.g style={{ x: inChrome, opacity: day }}><Street /></motion.g>
          <motion.rect x="0" y="30" width="520" height="150" fill="#0a0f2c" style={{ opacity: dark }} />
          <motion.g style={{ x: inChrome, opacity: lights }}><Street lamps /></motion.g>
        </g>
        <motion.g style={{ x: glintX, opacity: glint }}>
          <ellipse cx="0" cy="106" rx="34" ry="5" fill="url(#j-glint)" /><ellipse cx="0" cy="106" rx="2" ry="13" fill="url(#j-glint)" />
        </motion.g>

        <motion.g style={{ opacity: lights }}>
          <circle cx="456" cy="136" r="34" fill="url(#j-bloom)" /><circle cx="22" cy="129" r="20" fill="url(#j-tail)" />
        </motion.g>
      </motion.g>

      <Wheel cx={102} spin={spin} night={wheelDark} />
      <Wheel cx={398} spin={spin} night={wheelDark} />
    </motion.svg>
  );
}
