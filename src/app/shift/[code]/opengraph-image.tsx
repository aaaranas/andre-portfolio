import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { PLAYABLE } from "@/lib/ride";
import { longDay } from "@/lib/shift/day";
import { read } from "@/lib/shift/pass";
import { NAME } from "@/lib/site";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "One day's fares, job by job";

const K = "#141414", W = "#fff6e0";
const INKS = ["#1746a8", "#e2301b", "#ff8a1c", "#f7a8a0", "#0b2357", K];

export default async function Image({ params }: { params: Promise<{ code: string }> }) {
  const shift = read((await params).code);
  if (!shift) return new Response("Not one of ours", { status: 404 });
  const [bold, black] = await Promise.all([700, 900].map((w) => readFile(join(process.cwd(), `src/app/fonts/overpass-latin-${w}-normal.ttf`))));
  const total = shift.fares.reduce((a, b) => a + b, 0);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#ffd200", color: K, fontFamily: "o", fontWeight: 700, fontSize: 36 }}>
        <div style={{ display: "flex", justifyContent: "space-between", padding: "48px 56px 0" }}><span>{NAME}</span><span>{longDay(shift.day)}</span></div>
        <div style={{ display: "flex", alignItems: "baseline", padding: "0 56px" }}>
          <span style={{ fontWeight: 900, fontSize: 270, lineHeight: 0.8, letterSpacing: "-0.05em" }}>{total}</span>
          <span style={{ fontSize: 54, marginLeft: 30 }}>pesos in fares, of {PLAYABLE.length * 20}</span>
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", height: 170 }}>
          {shift.fares.map((fare, i) => (
            <div key={i} style={{ flex: 1, height: 44 + fare * 6, display: "flex", alignItems: "center", justifyContent: "center", background: INKS[i], color: i === 3 ? K : W, fontSize: 42 }}>{fare}</div>
          ))}
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "o", data: bold, weight: 700, style: "normal" }, { name: "o", data: black, weight: 900, style: "normal" }] },
  );
}
