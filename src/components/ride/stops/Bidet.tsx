"use client";
import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { useJob } from "../context";
import { HandIn } from "../JobCard";

const W = 560, H = 340, TILE = 70;
const CLEAN_AT = 0.86;
type Drop = { x: number; y: number; vx: number; vy: number; life: number };

function grime(c: CanvasRenderingContext2D) {
  c.globalCompositeOperation = "source-over";
  c.clearRect(0, 0, W, H);
  c.fillStyle = "rgba(122, 104, 62, .82)";
  c.fillRect(0, 0, W, H);
  let seed = 9;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 150; i++) {
    c.fillStyle = i % 3 ? "rgba(74, 66, 34, .28)" : "rgba(160, 146, 92, .3)";
    c.beginPath();
    c.ellipse(rand() * W, rand() * H, 8 + rand() * 46, 6 + rand() * 30, rand() * 3, 0, 7);
    c.fill();
  }
}

export default function BidetDemo() {
  const dirt = useRef<HTMLCanvasElement>(null);
  const water = useRef<HTMLCanvasElement>(null);
  const aim = useRef({ on: false, x: W / 2, y: H / 2 });
  const wake = useRef<() => void>(() => {});
  const [clean, setClean] = useState(0);
  const { job } = useJob("san-bidet-cebu");
  const [calls, setCalls] = useState<Record<number, boolean>>({});
  /** Stays true: a report that has been read can't be covered again. */
  const [done, setDone] = useState(false);

  useEffect(() => {
    const d = dirt.current?.getContext("2d", { willReadFrequently: true });
    const w = water.current?.getContext("2d");
    if (!d || !w) return;
    grime(d);
    let drops: Drop[] = [];
    let raf = 0;
    let frame = 0;
    let from: { x: number; y: number } | null = null;

    const measure = () => {
      const px = d.getImageData(0, 0, W, H).data;
      let clear = 0, n = 0;
      for (let i = 3; i < px.length; i += 4 * 37) { n++; if (px[i] < 70) clear++; }
      setClean(clear / n);
      if (clear / n >= CLEAN_AT) setDone(true);
    };
    const tick = () => {
      frame++;
      const { on, x, y } = aim.current;
      if (on) {
        d.globalCompositeOperation = "destination-out";
        // Wash the whole path since the last frame, so a fast hand or a slow
        // machine doesn't leave gaps.
        const a = from ?? { x, y };
        const steps = Math.max(1, Math.ceil(Math.hypot(x - a.x, y - a.y) / 12));
        for (let i = 1; i <= steps; i++) {
          const cx = a.x + ((x - a.x) * i) / steps;
          const cy = a.y + ((y - a.y) * i) / steps;
          const g = d.createRadialGradient(cx, cy, 6, cx, cy, 50);
          g.addColorStop(0, "rgba(0,0,0,.6)");
          g.addColorStop(1, "rgba(0,0,0,0)");
          d.fillStyle = g;
          d.fillRect(cx - 50, cy - 50, 100, 100);
        }
        from = { x, y };
        for (let i = 0; i < 5; i++) {
          const a = Math.random() * 6.3, v = 1.5 + Math.random() * 4.5;
          drops.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.5, life: 1 });
        }
        if (frame % 12 === 0) measure();
      } else from = null;
      w.clearRect(0, 0, W, H);
      if (on) {
        // The jet, from the hose in the bottom corner to wherever it is aimed.
        w.lineCap = "round";
        for (const [lw, col] of [[13, "rgba(120, 212, 232, .5)"], [5, "rgba(255,255,255,.9)"]] as const) {
          w.lineWidth = lw;
          w.strokeStyle = col;
          w.beginPath();
          w.moveTo(W - 46, H - 70);
          w.quadraticCurveTo((x + W) / 2, Math.min(y, H - 70) - 46, x, y);
          w.stroke();
        }
      }
      drops = drops.filter((p) => p.life > 0);
      for (const p of drops) {
        p.x += p.vx; p.y += p.vy; p.vy += 0.28; p.life -= 0.035;
        w.fillStyle = `rgba(235, 252, 255, ${p.life})`;
        w.beginPath(); w.arc(p.x, p.y, 1 + p.life * 3, 0, 7); w.fill();
      }
      if (aim.current.on || drops.length) raf = requestAnimationFrame(tick);
      else { raf = 0; w.clearRect(0, 0, W, H); measure(); }
    };
    wake.current = () => { if (!raf) raf = requestAnimationFrame(tick); };
    return () => cancelAnimationFrame(raf);
  }, []);

  const move = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    aim.current.x = ((e.clientX - r.left) / r.width) * W;
    aim.current.y = ((e.clientY - r.top) / r.height) * H;
  };
  const start = (e: React.PointerEvent<HTMLElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    move(e);
    aim.current.on = true;
    wake.current();
  };
  const stop = () => { aim.current.on = false; };

  /** The keyboard route: sweep the whole wall once. */
  const rinse = () => {
    const t0 = performance.now();
    const sweep = (now: number) => {
      const t = (now - t0) / 2600;
      if (t >= 1) return stop();
      const row = Math.floor(t * 7);
      const along = t * 7 - row;
      aim.current = { on: true, x: (row % 2 ? 1 - along : along) * W, y: 24 + row * 49 };
      wake.current();
      requestAnimationFrame(sweep);
    };
    requestAnimationFrame(sweep);
  };
  return (
    <div className="d-bidet">
      <div className={`wall${done ? " is-done" : ""}`} style={{ backgroundSize: `${(TILE / W) * 100}% ${(TILE / H) * 100}%` }}
        onPointerDown={done ? undefined : start} onPointerMove={move} onPointerUp={stop} onPointerCancel={stop}>
        <ul className="reports">
          {job.reports.map((r) => (
            <li key={r.id}>
              <strong>{r.place}</strong>
              <span>{r.bidet ? "Has a bidet" : "Only a tabo"}, rated {r.ratings.join(", ")}</span>
              <span>Nearest pin {r.nearest < 1000 ? `${r.nearest} m` : `${Math.round(r.nearest / 1000)} km`} away</span>
              <div role="group" aria-label={`Report from ${r.place}`}>
                {([true, false] as const).map((yes) => (
                  <button key={String(yes)} disabled={!done} aria-pressed={calls[r.id] === yes} onClick={() => setCalls({ ...calls, [r.id]: yes })}>{yes ? "Approve" : "Reject"}</button>
                ))}
              </div>
            </li>
          ))}
        </ul>
        <canvas ref={dirt} width={W} height={H} aria-hidden />
        <canvas ref={water} width={W} height={H} aria-hidden />
        <svg viewBox="0 0 90 120" className="hose" aria-hidden>
          <path d="M70 120Q86 84 52 66" stroke="#aeb9c4" strokeWidth="9" fill="none" />
          <path d="m12 34 26-16 24 44q3 12-8 14Z" fill="#fff" stroke="#0d3b32" strokeWidth="3" />
          <path d="m8 28 26-16 8 12-26 16Z" fill="#ff7d8a" stroke="#0d3b32" strokeWidth="3" />
        </svg>
      </div>
      <div className="bidet-bar">
        <span className="meter" role="img" aria-label={`${Math.round(clean * 100)} percent clean`}>
          <motion.i animate={{ scaleX: clean }} initial={false} />
        </span>
        {!done && <button className="btn" onClick={rinse}>Rinse it for me</button>}
      </div>
      <HandIn stop="san-bidet-cebu" answer={done && job.reports.every((r) => r.id in calls) ? { approve: job.reports.filter((r) => calls[r.id]).map((r) => r.id) } : undefined}>Send to the map</HandIn>
      <p className="demo-note">{done ? "Approve or reject all four. In the app, a moderator does this. Sample reports." : "Press and drag to hose down the wall."}</p>
    </div>
  );
}
