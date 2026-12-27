/**
 * Everyone in the jeepney. Flat colours come first (skin, shirt, hair), then
 * one set of translucent shades is laid over them, so each person is lit the
 * same way: daylight through the near windows from the upper right, the roof's
 * shadow from above, and a rim of sky from the open windows behind.
 *
 * Drawn in a 34 x 46 box per window, face centred on (16, 15), facing right.
 * Night is not handled here: Jeep.tsx darkens the whole cabin at once.
 */
import type { PlayableId } from "@/lib/ride";

const DARK = "#0a1330";
const HAIR = "#1d1512";

const HEAD = "M6 13.500C6 7.500 10.500 4.300 16.300 4.300S26.700 7.800 26.700 13.300c0 1.500.1 2.300.9 3.900.4.800.1 1.300-.7 1.500-.1 4.300-3.300 7.500-8.700 7.500C10.500 26.200 6 20.500 6 13.500Z";
const TORSO = "M1.500 54V38.500c0-6.200 3.700-9.300 9.500-11 2.700 2.300 7.500 2.300 10 0 6 1.700 10 4.800 10 11V54Z";

/** Gradients shared by all of them. Rendered once, in the jeepney's <defs>. */
export function RiderDefs() {
  return (
    <>
      <radialGradient id="r-skin" cx=".72" cy=".34" r=".85">
        <stop offset="0" stopColor="#fff1dc" stopOpacity=".5" /><stop offset=".34" stopColor="#fff1dc" stopOpacity=".08" />
        <stop offset=".62" stopColor="#3a1008" stopOpacity=".16" /><stop offset="1" stopColor="#2a0a10" stopOpacity=".58" />
      </radialGradient>
      <linearGradient id="r-cloth" x1="0" y1="0" x2="1" y2=".25">
        <stop offset="0" stopColor={DARK} stopOpacity=".55" /><stop offset=".3" stopColor={DARK} stopOpacity=".14" />
        <stop offset=".66" stopColor="#fff" stopOpacity=".26" /><stop offset=".82" stopColor="#fff" stopOpacity=".04" /><stop offset="1" stopColor={DARK} stopOpacity=".34" />
      </linearGradient>
      <linearGradient id="r-lap" x1="0" y1="0" x2="0" y2="1">
        <stop offset=".25" stopColor={DARK} stopOpacity="0" /><stop offset=".62" stopColor={DARK} stopOpacity=".5" />
      </linearGradient>
      <linearGradient id="r-gloss" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity=".62" /><stop offset=".4" stopColor="#fff" stopOpacity=".08" /><stop offset="1" stopColor={DARK} stopOpacity=".5" />
      </linearGradient>
      <radialGradient id="r-lens" cx=".38" cy=".32" r=".8">
        <stop offset="0" stopColor="#dffaff" /><stop offset=".25" stopColor="#5cc3d8" /><stop offset=".7" stopColor="#123a63" /><stop offset="1" stopColor="#050a18" />
      </radialGradient>
      <clipPath id="r-torso"><path d={TORSO} /></clipPath>
    </>
  );
}

function Hand({ x, y, skin }: { x: number; y: number; skin: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse rx="3.300" ry="2.700" fill={skin} /><ellipse rx="3.300" ry="2.700" fill="url(#r-skin)" />
      <path d="M.4-1.200h2.600M.6.200h2.600" stroke="#3a1008" strokeWidth=".45" opacity=".5" />
    </g>
  );
}

function Person({ skin, shirt, hat, children }: {
  skin: string;
  shirt: string;
  /** Replaces the hair. */
  hat?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <>
      {/* shirt: colour, roundness, folds, then the shade of the sill */}
      <path d={TORSO} fill={shirt} />
      <g clipPath="url(#r-torso)">
        <path d={TORSO} fill="url(#r-cloth)" />
        <path d="M8 31q-2.500 7-1.500 23M24.500 31.500q2.500 6 1.500 22" stroke={DARK} strokeWidth="1.200" fill="none" opacity=".34" />
        <path d="M12 41q4 2.500 9 .5M10.500 45.500q6 2 11 0" stroke={DARK} strokeWidth=".9" fill="none" opacity=".22" />
        <path d="M21.500 31q1.800 4 1.600 9" stroke="#fff" strokeWidth="1.300" fill="none" strokeLinecap="round" opacity=".28" />
        <path d={TORSO} fill="url(#r-lap)" />
      </g>
      {/* neck, in the shadow of the jaw */}
      <path d="M11.500 22h9v5.300q-4.500 4.700-9 0Z" fill={skin} /><path d="M11.500 22h9v5.300q-4.500 4.700-9 0Z" fill="#2a0a10" opacity=".42" />
      <path d="M10.800 27.400q5 5 10.400 0" stroke="#fff" strokeWidth=".9" fill="none" opacity=".35" />

      <path d={HEAD} fill={skin} />
      <path d={HEAD} fill="url(#r-skin)" />
      {/* features: brow, eye, nose, cheek, mouth */}
      <path d="M19 12.400q2.300-1.500 4.500-.3" stroke={HAIR} strokeWidth="1.100" fill="none" strokeLinecap="round" />
      <ellipse cx="21.200" cy="15.300" rx="1.900" ry="1.450" fill="#f6efe8" /><circle cx="21.700" cy="15.300" r="1.150" fill="#24140e" /><circle cx="22.100" cy="14.900" r=".4" fill="#fff" />
      <path d="M19.200 14.500q2-1.300 4 .1" stroke="#24140e" strokeWidth=".7" fill="none" />
      <path d="M25.700 15.500q.3 2.200 1.300 2.900-.9.700-2.200.3" stroke="#3a1008" strokeWidth=".6" fill="none" opacity=".55" />
      <ellipse cx="19.300" cy="19" rx="2.700" ry="1.700" fill="#e2563d" opacity=".2" />
      <path d="M19.700 21.200q2.600 1.900 5 .1" stroke="#5a1710" strokeWidth="1" fill="none" strokeLinecap="round" />
      <path d="M20.800 23q1.300.6 2.600 0" stroke="#fff" strokeWidth=".6" fill="none" opacity=".3" />
      {hat ?? (
        <g>
          <path d="M5.300 16.200C3.800 7.200 9 2.500 16.300 2.500c6.500 0 10.900 3.700 10.700 10-4.500-.4-8-2.500-9.300-5-1 3-3.200 5-6 5.700l-.6 4.700q-3 2.300-5.800-1.700Z" fill={HAIR} />
          <path d="M8 9.500q3.300-4.700 9.500-5M9 12q2.500-4.300 7-5.500M20 4.800q4 1.200 5.200 4.700" stroke="#a98a78" strokeWidth=".9" fill="none" strokeLinecap="round" opacity=".34" />
        </g>
      )}
      {/* ear */}
      <ellipse cx="11.200" cy="16.800" rx="1.900" ry="2.500" fill={skin} /><ellipse cx="11.200" cy="16.800" rx="1.900" ry="2.500" fill="#2a0a10" opacity=".2" />
      <path d="M11.800 15.500q-1.800.6-.8 2.600" stroke="#3a1008" strokeWidth=".6" fill="none" opacity=".6" />
      {/* sky through the far windows, caught on the back of the head and shoulder */}
      <path d="M5.700 16.500C5 9 9 3.500 15 3M2.300 44V38.500q0-5 5-8" stroke="var(--sky-low)" strokeWidth=".9" fill="none" strokeLinecap="round" opacity=".6" />
      {children}
    </>
  );
}

/** One rider per project, recognisable by what they brought along. */
const CAST: Record<PlayableId, { skin: string; shirt: string; hat?: React.ReactNode; prop: React.ReactNode }> = {
  pitik: { skin: "#c98a5b", shirt: "#d6301f",
    prop: (
      <g>
        <path d="M9 18.500 7 30M27 18.500q2 6-1 11" stroke="#14161d" strokeWidth=".9" fill="none" />
        <path d="M11.500 17.800h4l1-2h5l1 2h5q1.500 0 1.500 1.500v8.200q0 1.500-1.500 1.500h-16q-1.500 0-1.500-1.500v-8.200q0-1.500 1.500-1.500Z" fill="#20232d" />
        <path d="M10 20.500h19v2H10Z" fill="#59606e" /><path d="M10.500 18.700h18" stroke="#fff" strokeWidth=".6" opacity=".55" />
        <circle cx="20" cy="23.700" r="5" fill="#0b0d13" stroke="#aeb7c2" strokeWidth=".9" /><circle cx="20" cy="23.700" r="3.500" fill="url(#r-lens)" />
        <circle cx="18.700" cy="22.300" r=".9" fill="#fff" opacity=".9" /><rect x="25.800" y="18.700" width="2.200" height="1.500" rx=".4" fill="#ffe9a8" />
        <Hand x={10.500} y={27} skin="#c98a5b" /><Hand x={28.500} y={27} skin="#c98a5b" />
      </g>
    ) },
  "frag-avenue": { skin: "#e0a878", shirt: "#7c2454",
    prop: (
      <g>
        <path d="M22 45q7-2 6-13" stroke="#e0a878" strokeWidth="4.600" fill="none" strokeLinecap="round" />
        <path d="M24 45q6.500-3 5.500-13" stroke="#2a0a10" strokeWidth="1.400" fill="none" opacity=".3" />
        <rect x="23" y="18.500" width="10" height="13" rx="2.200" fill="#ff9db9" /><rect x="24.300" y="23" width="7.400" height="7.300" rx="1.200" fill="#e85f8b" />
        <rect x="23" y="18.500" width="10" height="13" rx="2.200" fill="url(#r-gloss)" />
        <path d="M24.700 20.300v8.500" stroke="#fff" strokeWidth="1.100" strokeLinecap="round" opacity=".85" />
        <rect x="25.700" y="13.500" width="4.600" height="5" rx=".8" fill="#e8b321" /><rect x="25.700" y="13.500" width="4.600" height="5" rx=".8" fill="url(#r-gloss)" />
        <Hand x={27.500} y={32.500} skin="#e0a878" />
      </g>
    ) },
  "komyut-ta-bai": { skin: "#a9693f", shirt: "#2360e0",
    prop: (
      <g>
        <path d="M29 32.500c-5.800-7.500-7-10-7-13a7 7 0 0 1 14 0c0 3-1.200 5.500-7 13Z" fill="#e23b2e" />
        <path d="M29 32.500c-5.800-7.500-7-10-7-13a7 7 0 0 1 14 0c0 3-1.200 5.500-7 13Z" fill="url(#r-gloss)" />
        <circle cx="29" cy="19.500" r="2.700" fill="#fff" /><path d="M26.300 19.500a2.700 2.700 0 0 1 5.400 0" fill={DARK} opacity=".25" />
        <Hand x={28.500} y={34} skin="#a9693f" />
      </g>
    ) },
  irregskolar: { skin: "#c98a5b", shirt: "#0f6b45",
    hat: (
      <g>
        <path d="M5.300 16.200C4.300 11 5.500 7 8 5h17q2.500 3 2 7.500-5-.5-9-3.500-3 3-6.300 4l-.6 4.900q-3 2.300-5.800-1.700Z" fill={HAIR} />
        <path d="M7.500 5.500h18.500v4.300q-9 3-18.500 0Z" fill="#141a30" /><path d="M7.500 7.700h18.500" stroke="#fff" strokeWidth=".5" opacity=".2" />
        <path d="M1 3.800 16-2l16 5.800-15 5.400Z" fill="#232b49" /><path d="M1 3.800 16-2l16 5.800-15 5.400Z" fill="url(#r-cloth)" />
        <path d="M1 3.800 17 9.200l15-5.400v1L17 10.400 1 4.800Z" fill="#070b1c" />
        <path d="M17 3.300 28.500 5.500V13" stroke="#ffc914" strokeWidth="1" fill="none" /><path d="M27.200 12.500h2.600l.5 5h-3.600Z" fill="#e0a800" /><path d="M28 13v4.200M29 13v4.200" stroke="#fff3b8" strokeWidth=".4" />
      </g>
    ),
    prop: null },
  iskoarena: { skin: "#a9693f", shirt: "#f06a1c",
    hat: (
      <g>
        <path d="M5.300 16.200C3.800 7.200 9 2.500 16.300 2.500c6.500 0 10.900 3.700 10.700 9-6-1.500-11-1.300-15 .5l-.6 5.900q-3 2.300-6.100-1.700Z" fill={HAIR} />
        <path d="M5.200 11.500q10.500-5.500 21.700-2.800l.1 3.300q-11.500-2.300-21.900 2.800Z" fill="#f4f6fb" /><path d="M5.200 11.500q10.500-5.500 21.700-2.800l.1 3.300q-11.500-2.300-21.900 2.800Z" fill="url(#r-cloth)" />
      </g>
    ),
    prop: (
      <g>
        <path d="M23 46q7-3 6-11" stroke="#a9693f" strokeWidth="4.600" fill="none" strokeLinecap="round" />
        <circle cx="28.500" cy="26" r="7.800" fill="#e8772a" />
        <path d="M20.700 26h15.600M28.500 18.200v15.600M23 20.500q4.500 5.500 0 11M34 20.500q-4.500 5.500 0 11" stroke="#3a1508" strokeWidth=".9" fill="none" />
        <circle cx="28.500" cy="26" r="7.800" fill="url(#r-skin)" /><path d="M24.500 21q2-1.700 4.500-1.500" stroke="#fff" strokeWidth="1.100" strokeLinecap="round" fill="none" opacity=".7" />
        <Hand x={28} y={34} skin="#a9693f" />
      </g>
    ) },
  "san-bidet-cebu": { skin: "#e0a878", shirt: "#1593a5",
    prop: (
      <g fill="none" strokeLinecap="round">
        <path d="M26 46q-3-6 .5-11V24l5.500-5" stroke="#3b4656" strokeWidth="4" />
        <path d="M26 46q-3-6 .5-11V24l5.500-5" stroke="#c3ced8" strokeWidth="2.800" />
        <path d="M25.700 33V24l5.500-5" stroke="#fff" strokeWidth=".9" />
        <path d="M30 16.200 34.500 21" stroke="#3b4656" strokeWidth="3.400" /><path d="M30 16.200 34.500 21" stroke="#eef4f8" strokeWidth="1.900" />
        <path d="M34 15l3.500-3M35.500 17l4-1.500" stroke="#dff6fa" strokeWidth=".9" />
        <Hand x={26.500} y={31} skin="#e0a878" />
      </g>
    ) },
};

export function Rider({ id }: { id: PlayableId }) {
  const { prop, ...look } = CAST[id];
  return <Person {...look}>{prop}</Person>;
}

export function Driver() {
  const skin = "#b87848";
  return (
    <Person
      skin={skin}
      shirt="#f2b90c"
      hat={
        <g>
          <path d="M5.500 16.500Q4.500 12 6 9.500h6l-.9 8.500q-3 2-5.600-1.500Z" fill={HAIR} />
          <path d="M5 11.500C5 5 9.500 1.700 16 1.700S27 5.500 27 11Q16 8.800 5 11.500Z" fill="#d9301f" />
          <path d="M5 11.500C5 5 9.500 1.700 16 1.700S27 5.500 27 11Q16 8.800 5 11.500Z" fill="url(#r-cloth)" />
          <path d="M16.500 1.700Q12 5 11.300 10M16.500 1.700Q21 4.500 22 9.900" stroke="#5d0c08" strokeWidth=".6" fill="none" opacity=".7" />
          <circle cx="16.300" cy="1.900" r=".9" fill="#a51d12" />
          <path d="M17 9.300q9-.4 18.300 3.400.6 1.200-.7 1.300Q25 12 17 12.600Z" fill="#b3241a" /><path d="M18 9.900q8.500 0 16.400 3" stroke="#ff9a88" strokeWidth=".8" fill="none" opacity=".8" />
          {/* the peak shades the eyes */}
          <path d="M12.500 11.200q8-1 14.300.8l.4 2.300q-7-.2-14.700-3.100Z" fill="#2a0a10" opacity=".34" />
        </g>
      }
    >
      <path d="M20 35q8 6 19.500-1.500" stroke="#5a2f16" strokeWidth="6.600" fill="none" strokeLinecap="round" />
      <path d="M20 35q8 6 19.500-1.500" stroke={skin} strokeWidth="5.600" fill="none" strokeLinecap="round" />
      <path d="M21 33.600q8 5.500 18-1.300" stroke="#ffe0bd" strokeWidth="1.300" fill="none" strokeLinecap="round" opacity=".5" />
      <path d="M14 30.500q6-1.500 10.300 2.300l-2 7.200q-6 1-9.300-3Z" fill="#e3ab0a" /><path d="M13 37q3.500 4 9.300 3l.6-2.200q-5.500.8-9.500-2.600Z" fill="#7a5600" opacity=".4" /><path d="M24.300 32.800l-2 7.200" stroke="#7a5600" strokeWidth="1" opacity=".7" /><path d="M17 31.200q4-.2 6.500 2" stroke="#fff3b8" strokeWidth=".9" fill="none" opacity=".8" />
      <Hand x={40} y={32.800} skin={skin} />
    </Person>
  );
}
