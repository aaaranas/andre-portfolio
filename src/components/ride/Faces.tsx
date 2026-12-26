"use client";
/** Only in the one-file build: the page explains, and hands out, its other forms. */
import { useState } from "react";
import { self } from "@/lib/in-file";

const FACES = [["jpg", "photo"], ["pdf", "résumé"], ["docx", "résumé for Word"], ["zip", "source"]] as const;

export function Faces() {
  // Rendered in the browser only, so reading the address during render is safe.
  const [me] = useState(self);
  const base = decodeURIComponent(me.split("/").pop() ?? "").replace(/\.[^.]*$/, "") || "andre";
  // Browsers ignore download names on file://, so there the visitor has to rename it.
  const online = me.startsWith("http");
  return (
    <div className="faces">
      {/* eslint-disable-next-line @next/next/no-img-element -- the page is its own picture */}
      <img src={me} alt="The jeepney on its route, everyone aboard" />
      <div>
        <p><strong>This page is also a photo.</strong> {online ? "Save the same file as:" : "Rename this file to end in:"}</p>
        <ul>
          {FACES.map(([ext, what]) => (
            <li key={ext}>{online ? <a href={me} download={`${base}.${ext}`}>.{ext}</a> : <b>.{ext}</b>} {what}</li>
          ))}
        </ul>
        <p>Or run <code>python3 {base}.jpg</code></p>
      </div>
    </div>
  );
}
