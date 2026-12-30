import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { PLAYABLE } from "@/lib/ride";
import { longDay } from "@/lib/shift/day";
import { read } from "@/lib/shift/pass";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "A punched fare ticket for one shift on the 12K jeepney";

const INK = "#0d3b32";

export default async function Image({ params }: { params: Promise<{ code: string }> }) {
  const shift = read((await params).code);
  if (!shift) return new Response("Not a real ticket", { status: 404 });
  const [sign, plate] = await Promise.all([
    readFile(join(process.cwd(), "src/app/fonts/shrikhand-latin-400-normal.ttf")),
    readFile(join(process.cwd(), "src/app/fonts/sofia-sans-extra-condensed-latin-700-normal.ttf")),
  ]);
  const total = shift.fares.reduce((a, b) => a + b, 0);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#ff9d95", padding: 48, fontFamily: "plate", color: INK }}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#fff4f0", padding: "40px 56px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 46 }}>
            <span style={{ fontFamily: "sign", fontSize: 72, color: "#c21d3a" }}>12K</span>
            <span>{longDay(shift.day)}</span>
          </div>
          <div style={{ display: "flex", alignItems: "baseline" }}>
            <span style={{ fontFamily: "sign", fontSize: 200, lineHeight: 1 }}>{total}</span>
            <span style={{ fontSize: 60, marginLeft: 28 }}>pesos in fares, of {PLAYABLE.length * 20}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            {shift.fares.map((fare, i) => (
              <div key={i} style={{ width: 118, height: 118, borderRadius: 59, border: `5px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 72, background: fare ? INK : "transparent", color: fare ? "#ffc4bf" : INK }}>{fare || "–"}</div>
            ))}
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "sign", data: sign, weight: 400, style: "normal" }, { name: "plate", data: plate, weight: 700, style: "normal" }] },
  );
}
