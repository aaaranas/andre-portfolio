/**
 * The cast. Six passengers and a driver, drawn the way the rest of the city is
 * printed: flat colour inside a heavy bottle-green line, one patch of dot
 * screen for shade, and the second ink showing where it slipped.
 *
 * Everyone is a bust in a 120 x 130 box, turned a little to the right. The
 * jeepney shows them small in its windows and a job card shows them large, so
 * each has to be recognisable from the outline alone.
 */
import type { PlayableId } from "@/lib/ride";

const INK = "#0d3b32";
const HAIR = "#15302b";
/** What they think of your answer so far. */
export type Mood = "ask" | "happy" | "no";

const HEAD = "M40 46C40 25 85 24 85 47c0 5 .5 7 1 12 0 15-9 26-22 26C49 85 40 73 40 58Z";
const TORSO = "M9 134c0-24 14-32 41-39q12 9 26 0c24 6 36 14 36 39Z";
const line = { stroke: INK, strokeWidth: 3, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const thin = { ...line, strokeWidth: 2.2, fill: "none" } as const;

/** Shared by all of them. Rendered once, in the jeepney's <defs>. */
export function RiderDefs() {
  return (
    <>
      <pattern id="r-dots" width="3.200" height="3.200" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><circle cx="1.600" cy="1.600" r=".72" fill={INK} /></pattern>
      <clipPath id="r-head"><path d={HEAD} /></clipPath>
      <clipPath id="r-torso"><path d={TORSO} /></clipPath>
    </>
  );
}

function Face({ mood, brows = true, lashes }: { mood: Mood; brows?: boolean; lashes?: boolean }) {
  return (
    <g>
      {mood === "happy"
        ? <path d="M53.500 58q4.500-6 9 0M71.500 58q4-6 8.500 0" {...line} fill="none" />
        : (
          <g className="r-eyes" fill={INK}>
            <ellipse cx="58" cy="57" rx="2.700" ry="3.700" /><ellipse cx="75.500" cy="57" rx="2.700" ry="3.700" />
            {lashes && <path d="M54.500 54.500l-3-2M79 54.500l3-2" {...thin} />}
          </g>
        )}
      {brows && <path d={mood === "no" ? "M52 47.500l9 2.500M72 47q4-3.500 9-1.500" : "M52.500 48q4.500-3.500 9-1M72 47q4.500-2.500 8.500 1"} {...thin} strokeWidth="2.600" />}
      <path d="M68.500 57q4.500 6.500-1.500 7.500" {...thin} />
      {mood === "happy"
        ? <><path d="M57.500 69.500q9 3 17.500 0-1 10.500-9 10.500t-8.500-10.500Z" {...thin} fill={INK} strokeWidth="2" /><path d="M61.500 77q4.500-3.500 9 .2-4.500 4-9-.2Z" fill="#ff5a6e" /></>
        : <path d={mood === "no" ? "M59 75q3.500-4 7 0t7.500-1" : "M60 73q7 5 13.500-.5"} {...line} strokeWidth="2.600" fill="none" />}
    </g>
  );
}

function Hand({ x, y, r = 0, fill }: { x: number; y: number; r?: number; fill: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r})`}>
      <path d="M-9-5q0-5 6-5H5q6 0 6 6v5q0 9-10 9-10 0-10-9Z" fill={fill} {...line} />
      <path d="M-2-3.500h7M-2 1.500h7" {...thin} />
    </g>
  );
}

function Bust({ skin, shirt, print, back, front, collar, mood, ear = true, children, face }: {
  skin: string;
  shirt: string;
  /** Pattern on the shirt, clipped to it. */
  print?: React.ReactNode;
  /** Hair behind the head, then hair or a hat over it. */
  back?: React.ReactNode;
  front: React.ReactNode;
  collar?: React.ReactNode;
  mood: Mood;
  ear?: boolean;
  face?: React.ReactNode;
  /** Whatever they brought along. */
  children?: React.ReactNode;
}) {
  return (
    <g>
      {back}
      <path d={TORSO} fill={shirt} />
      <g clipPath="url(#r-torso)">{print}<path d="M0 90h34q-8 20-4 44H0Z" fill="url(#r-dots)" opacity=".5" /></g>
      <path d={TORSO} fill="none" {...line} />
      <path d="M51 78v18q12 11 24 0V78Z" fill={skin} {...line} />
      <path d="M52 84q12 9 23-2v7q-12 9-23 0Z" fill="url(#r-dots)" opacity=".75" />
      {collar}
      {ear && <><path d="M41 53q-9-3-9 5t9 8Z" fill={skin} {...line} /><path d="M38 57q-3 1-1 4.500" {...thin} strokeWidth="1.800" /></>}
      <path d={HEAD} fill={skin} />
      <g clipPath="url(#r-head)"><path d="M38 40h9q-3 28 17 47H38Z" fill="url(#r-dots)" opacity=".42" /><circle cx="54" cy="68" r="5.500" fill="#ff5a6e" opacity=".6" /><circle cx="80" cy="68" r="5" fill="#ff5a6e" opacity=".6" /></g>
      <path d={HEAD} fill="none" {...line} />
      {face ?? <Face mood={mood} />}
      {front}
      {children}
    </g>
  );
}

type Role = (p: { mood: Mood }) => React.ReactNode;

const CAST: Record<PlayableId, Role> = {
  /** The photographer: a blunt bob, a striped shirt and a camera nearly as wide as they are. */
  pitik: ({ mood }) => (
    <Bust mood={mood} skin="#e3a877" shirt="#fff4f0" ear={false}
      print={<path d="M0 104q60 12 120 0M0 114q60 12 120 0M0 124q60 12 120 0" stroke="#ff5a6e" strokeWidth="5" fill="none" />}
      back={<path d="M31 80C24 40 34 12 63 12s39 26 33 67q-7 6-14 2H46q-8 5-15-1Z" fill={HAIR} {...line} />}
      front={<>
        <path d="M37 60C33 32 44 19 63 19s29 13 25 41q-3-7-4-13-6 2-12-1-7 4-13 0-6 4-13 1-2 7-9 13Z" fill={HAIR} {...line} />
        <path d="M47 29q7-6 15-5M73 26q6 3 8 9" {...thin} stroke="#7fd8b0" strokeWidth="2.400" />
        <path d="M37 42l9-4M38 48l9-4" {...line} stroke="#ffa91f" strokeWidth="3.600" />
      </>}
      collar={<path d="M44 97Q50 112 48 118M82 97Q84 108 90 112" {...line} strokeWidth="4" fill="none" />}
    >
      <path d="M41 100h13l4-7h16l4 7h15q5 0 5 5v24H36v-24q0-5 5-5Z" fill="#7fd8b0" {...line} />
      <path d="M37.500 110h59" {...thin} />
      <circle cx="67" cy="115" r="13" fill="#fff4f0" {...line} /><circle cx="67" cy="115" r="7.500" fill={INK} /><path d="M63.500 112.500q1.500-2.500 4-2.500" {...thin} stroke="#fff4f0" />
      <rect x="85" y="103.500" width="8" height="5" fill="#ffa91f" stroke={INK} strokeWidth="1.600" />
      <Hand x={36} y={120} fill="#e3a877" /><Hand x={98} y={120} fill="#e3a877" />
    </Bust>
  ),

  /** Dressed for somewhere better: a tall quiff, a roll neck, one earring, mid-spray. */
  "frag-avenue": ({ mood }) => (
    <Bust mood={mood} skin="#c98452" shirt="#5a2aa6"
      print={<path d="M52 104Q40 116 38 134M76 104q10 12 11 30" stroke="#c9b2f5" strokeWidth="3" fill="none" />}
      collar={<><path d="M46 90q17 11 34-1l3 11q-20 14-40 1Z" fill="#7b48cf" {...line} /><path d="M53 95l-1 8M61 97v9M69 97l1 8M76 94l2 8" {...thin} strokeWidth="1.800" /></>}
      front={<>
        <path d="M39 60q-5-14-2-24C32 18 50 8 66 12c14-9 34 3 28 20-2 6-5 8-8 12-5-8-14-9-22-7-8 1-13 0-17-3 0 10-3 18-8 26Z" fill={HAIR} {...line} />
        <path d="M48 23q13-8 25-3 8-4 13 2M52 30q12-4 22-2" {...thin} stroke="#c9b2f5" strokeWidth="2.400" />
        <circle cx="36" cy="70" r="3.600" fill="#ffa91f" stroke={INK} strokeWidth="2" />
      </>}
    >
      <path d="M92 100h17v28H88v-28Z" fill="#ffc4bf" {...line} /><path d="M89.500 113h18v14h-18Z" fill="#ff5a6e" /><path d="M88 100h21v28H88Z" fill="none" {...line} />
      <rect x="94" y="90" width="9" height="10" fill="#ffa91f" {...line} />
      <path d="M103 93q12-1 11 9" {...thin} /><ellipse cx="114" cy="105" rx="4.500" ry="6" fill="#ffa91f" {...line} strokeWidth="2.400" />
      <g className="r-puff" fill="#ff5a6e" stroke={INK} strokeWidth="1.800"><circle cx="95" cy="80" r="3" /><circle cx="105" cy="73" r="3.800" /><circle cx="95" cy="66" r="2.600" /><circle cx="107" cy="59" r="2.600" /></g>
      <Hand x={89} y={119} r={-6} fill="#c98452" />
    </Bust>
  ),

  /** Has taken this route for thirty years: bucket hat, moustache, a towel for the heat. */
  "komyut-ta-bai": ({ mood }) => (
    <Bust mood={mood} skin="#a86a40" shirt="#8cc4f0"
      print={<path d="M20 92v44M36 92v44M88 92v44M104 92v44" stroke="#fff4f0" strokeWidth="4" />}
      face={<>
        <Face mood={mood} brows={false} />
        <path d="M66.500 65.500q-9-3-14 5.500 7 3 14-.5 8 3.500 14 0-5-8-14-5Z" fill={HAIR} {...line} strokeWidth="2" />
      </>}
      front={<>
        <path d="M39 58q-2-6 0-11h6l-1 11Z" fill={HAIR} />
        <path d="M39 42C39 15 48 11 64 11s24 5 25 30Z" fill="#ffa91f" {...line} />
        <path d="M39.500 33q25-9 49 0l.6 8H39Z" fill="#c21d3a" {...line} strokeWidth="2.400" />
        <path d="M25 48q4-9 15-11 25-6 48 0 11 3 14 10-6 6-15 2-23-6-45 1-10 4-17-2Z" fill="#ffa91f" {...line} />
        <path d="M34 46q30-9 60-1" {...thin} strokeWidth="1.600" strokeDasharray="4 4" />
      </>}
      collar={<>
        <path d="M46 90q-14 4-17 14l5 32h17q-4-22 3-34ZM80 90q12 4 14 14l-3 32H76q4-20-4-34Z" fill="#fff4f0" {...line} />
        <path d="M33.500 121l16-1M34.500 127l16-1M76.500 120l15.500 1M76 126l15.500 1" stroke="#ff5a6e" strokeWidth="2.600" />
      </>}
    >
      <path d="M100 113c-9-12-12-16-12-23a12 12 0 0 1 24 0c0 7-3 11-12 23Z" fill="#ff5a6e" {...line} /><circle cx="100" cy="90" r="4.600" fill="#fff4f0" stroke={INK} strokeWidth="2.400" />
      <Hand x={99} y={120} fill="#a86a40" />
    </Bust>
  ),

  /** Eighteen units and no sleep: a bun held up by a pencil, round glasses, a hoodie. */
  irregskolar: ({ mood }) => (
    <Bust mood={mood} skin="#f0bd8f" shirt="#c21d3a" ear={false}
      back={<>
        <path d="M34 78C24 52 32 22 62 21s39 28 31 56q-8 5-14 1H46q-6 4-12 0Z" fill={HAIR} {...line} />
      </>}
      collar={<>
        <path d="M43 89q-12 6-9 15 12 12 29 12 16 0 28-12 3-9-10-15-4 11-19 11T43 89Z" fill="#e8465c" {...line} />
        <path d="M54 114v13M72 114v13" {...line} stroke="#fff4f0" strokeWidth="3.400" /><path d="M54 127v4M72 127v4" {...line} />
      </>}
      face={<>
        <Face mood={mood} lashes={false} />
        <circle cx="57.500" cy="57" r="10" fill="#fff4f0" fillOpacity=".34" {...line} strokeWidth="2.600" /><circle cx="77" cy="57" r="9" fill="#fff4f0" fillOpacity=".34" {...line} strokeWidth="2.600" />
        <path d="M67.500 56q1-2 .8 0M47.500 55l-7-2" {...line} strokeWidth="2.600" fill="none" />
        <path d="M52 53l4-3.500M72 53l3.500-3" {...thin} stroke="#fff4f0" />
      </>}
      front={<>
        <path d="M44 12 92-2" {...line} strokeWidth="8" /><path d="M44 12 88-.8" stroke="#ffa91f" strokeWidth="4.500" /><path d="M43 12.300l4-1.200" stroke="#ff5a6e" strokeWidth="4.500" />
        <path d="M52 20c-9-6-5-20 8-21 8-4 21 1 20 11 1 8-6 13-14 13-6 1-11 0-14-3Z" fill={HAIR} {...line} />
        <path d="M58 7q7-6 15 0M59 14q7-5 14 0" {...thin} stroke="#ffe08a" strokeWidth="2" />
        <path d="M37 62C33 36 45 23 63 23s27 13 25 37q-4-14-15-20-2 4-9 5 1-3 0-6-8 12-23 13-1 5-4 10Z" fill={HAIR} {...line} />
        <path d="M31 70q-4 5-3 10M95 68q3 5 2 9" {...thin} />
      </>}
    />
  ),

  /** Warmed up since six in the morning: curls over a headband, a number, a ball on one finger. */
  iskoarena: ({ mood }) => (
    <Bust mood={mood} skin="#8a5232" shirt="#ffa91f"
      print={<><path d="M0 134V104l26-8q6 16 2 38ZM120 134V104l-24-8q-6 16-2 38Z" fill="#8a5232" /><path d="M26 95q7 17 2 40M97 95q-7 17-2 40" stroke="#7c1450" strokeWidth="7" fill="none" /></>}
      collar={<><path d="M46 95q17 19 34 0" stroke="#7c1450" strokeWidth="7" fill="none" /><path d="M43 97q20 22 40 0" {...thin} /><text x="62" y="125" textAnchor="middle" className="jeep-sign" fontSize="17" fill="#7c1450">12</text></>}
      front={<>
        <path d="M40 38q-7-3-4-10 0-8 9-8 3-9 12-7 7-6 14 0 9-2 11 6 9 1 7 10 4 6-3 10Z" fill={HAIR} {...line} />
        <path d="M46 28q4-4 7 0M60 21q4-4 7 0M74 28q3-4 7 0M59 31q4-4 7 0" {...thin} stroke="#ffb894" strokeWidth="2" />
        <path d="M39 38q24-9 48 0l.5 9q-25-8-49 1Z" fill="#fff4f0" {...line} /><path d="M39 43.500q24-8 48-.5" stroke="#ff5a6e" strokeWidth="2.800" fill="none" />
      </>}
    >
      <path d="M103 134q6-17 3-32" {...line} strokeWidth="14" fill="none" /><path d="M103 136q6-19 3-34" stroke="#8a5232" strokeWidth="8.500" fill="none" />
      <path d="M99 101q-1-7 6-7v-9q0-3 2.700-3t2.800 3v9q5 1 4 7-1 7-8 7-7 0-7.500-7Z" fill="#8a5232" {...line} strokeWidth="2.600" />
      <g className="r-ball"><circle cx="107" cy="65" r="16" fill="#ff7a3c" {...line} /><path d="M91 65h32M107 49v32M96 53.500q9 11.500 0 23M118 53.500q-9 11.500 0 23" {...thin} /></g>
    </Bust>
  ),

  /** Nobody inspects a comfort room like Lola: set curls, a house dress, a rubber glove, the bidet held high. */
  "san-bidet-cebu": ({ mood }) => (
    <Bust mood={mood} skin="#d79a69" shirt="#ffa91f"
      print={<g fill="#fff4f0">{[[22, 116], [42, 108], [58, 122], [80, 110], [38, 128], [94, 126], [14, 130]].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}><circle cx="-3" r="3.200" /><circle cx="3" r="3.200" /><circle cy="-3" r="3.200" /><circle cy="3" r="3.200" /><circle r="2" fill="#c21d3a" /></g>
      ))}</g>}
      back={<path d="M36 72q-10-2-9-11-7-6-1-14-4-9 5-13 0-11 11-12 4-10 15-8 9-7 18 1 10-1 13 9 10 3 8 13 7 7 0 14 2 10-8 13Z" fill="#dfe6df" {...line} />}
      collar={<path d="M47 93q-8 4-8 10l15 5 9-8 10 8 15-5q-1-7-9-10-8 10-16 7-9 2-16-7Z" fill="#fff4f0" {...line} />}
      face={<>
        <Face mood={mood} />
        <path d="M49 63q3 2 6 1.500M79 64q3 0 4.500-1.500" {...thin} strokeWidth="1.600" />
      </>}
      front={<>
        <path d="M38 58q-7-7 0-14-3-10 7-12 3-10 13-7 9-6 16 1 10 0 11 9 7 6 2 14-7 0-9-7-8 3-12-3-7 5-13 1-1 8-8 9 0 6-7 9Z" fill="#dfe6df" {...line} />
        <path d="M43 46q0-6 6-6M53 34q4-5 9-1M69 34q5-4 9 1M34 33q2-4 6-4M88 31q4 3 2 7" {...thin} strokeWidth="2" />
        <circle cx="36" cy="69" r="3.400" fill="#fff4f0" stroke={INK} strokeWidth="2.200" />
      </>}
    >
      <path d="M98 138q-9-10 0-18 7-7 2-20" {...line} strokeWidth="8" fill="none" /><path d="M98 139q-9-11 0-19 7-7 2-20" stroke="#8cc4f0" strokeWidth="3.400" fill="none" />
      <path d="M95 92V70q0-9 9-12l5 9q-4 2-4 6v19Z" fill="#fff4f0" {...line} /><path d="M102 50l8 22 7-3-8-22Z" fill="#0b5688" {...line} />
      <path d="M95 77l-5 3v7" {...thin} />
      <g className="r-puff" {...line} stroke="#0b5688" strokeWidth="3"><path d="M116 47l6-5M119 54l7-2M121 61h6" /></g>
      <path d="M85 136q0-16 2-20h22q3 8 2 20Z" fill="#ff5a6e" {...line} /><path d="M83.500 113h29v7h-29Z" fill="#ff8f98" {...line} strokeWidth="2.600" />
      <Hand x={100} y={101} fill="#ff5a6e" />
    </Bust>
  ),
};

export function Rider({ id, mood = "ask" }: { id: PlayableId; mood?: Mood }) {
  return CAST[id]({ mood });
}

/** Tatay at the wheel: cap, dark glasses, one arm out along the dashboard. */
export function Driver() {
  const skin = "#b3744a";
  return (
    <Bust mood="ask" skin={skin} shirt="#fff4f0"
      print={<path d="M14 92v44M28 92v44M94 92v44" stroke="#7fd8b0" strokeWidth="5" />}
      collar={<path d="M48 92l-9 10 14 9 10-10 10 10 13-9-8-10q-15 13-30 0Z" fill="#7fd8b0" {...line} />}
      face={<>
        <Face mood="ask" brows={false} />
        <path d="M49 50h17l2 3 3-3h15q1 14-8 14-7 0-9-10-3 11-11 11-9 0-9-15ZM49 52l-10-1" fill={HAIR} {...line} strokeWidth="2.600" />
        <path d="M54 55l5-2M75 55l4-2" {...thin} stroke="#7fd8b0" />
        <path d="M67 66q-8-2-13 5 7 2 13 0 7 2 13 0-5-7-13-5Z" fill={HAIR} />
      </>}
      front={<>
        <path d="M39 58q-2-7 0-13h6l-1 13Z" fill={HAIR} />
        <path d="M37 43C35 15 49 10 63 10s25 7 25 28q-26-6-51 5Z" fill="#c21d3a" {...line} /><path d="M66 10q-8 12-7 26" {...thin} />
        <path d="M60 37q29-6 52 7-2 6-9 4-21-6-43-3Z" fill="#ff5a6e" {...line} />
      </>}
    >
      <path d="M92 116q20 4 42-10" {...line} strokeWidth="16" fill="none" /><path d="M92 116q20 4 42-10" stroke={skin} strokeWidth="10.500" fill="none" strokeLinecap="round" />
      <path d="M80 101q14-6 22 1l4 24q-14 5-24 0Z" fill="#7fd8b0" {...line} />
    </Bust>
  );
}

/** A passenger leaning out of the frame, for the job card. */
export function Portrait({ id, mood }: { id: PlayableId; mood: Mood }) {
  return (
    <svg className={`job-face is-${mood}`} viewBox="-3 -7 130 138" aria-hidden="true">
      <rect x="3" y="24" width="114" height="104" fill="#fff4f0" />
      <path d="M60 128 3 96v32ZM60 128 3 58V34ZM60 128 14 24h20ZM60 128 52 24h18ZM60 128 90 24h20ZM60 128 117 40v24ZM60 128 117 88v20Z" fill="var(--b-pop)" opacity=".2" />
      <rect x="3" y="24" width="114" height="104" fill="none" stroke={INK} strokeWidth="3" />
      <clipPath id={`face-${id}`}><path d="M-3-7H127V126.500H-3Z" /></clipPath>
      <g clipPath={`url(#face-${id})`}><Rider id={id} mood={mood} /></g>
      <path d="M1.500 128h117" stroke={INK} strokeWidth="6" />
    </svg>
  );
}
