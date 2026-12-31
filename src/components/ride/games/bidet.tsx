"use client";
import { useEffect, useRef } from "react";
import type { Report } from "@/lib/shift/jobs";
import { jobOf, useDaily, type Game, type Play } from "../jobs";
import { ART } from "../world";

const W = 710, H = 320;
const CLEAN_AT = 0.84;
type Drop = { x: number; y: number; vx: number; vy: number; life: number };

function Wall({ reports, calls, onCall, done, onDone, rinse }: {
  reports: Report[]; calls: Record<number, boolean>; onCall: (id: number, yes: boolean) => void;
  done: boolean; onDone: () => void;
  /** Goes up by one each time the visitor asks for the wall to be washed for them. */
  rinse: number;
}) {
  const dirt = useRef<HTMLCanvasElement>(null);
  const water = useRef<HTMLCanvasElement>(null);
  const aim = useRef({ on: false, x: W / 2, y: H / 2 });
  const wake = useRef<() => void>(() => {});
  const finish = useRef(onDone);
  useEffect(() => { finish.current = onDone; }, [onDone]);

  useEffect(() => {
    const d = dirt.current?.getContext("2d", { willReadFrequently: true });
    const w = water.current?.getContext("2d");
    if (!d || !w) return;
    d.fillStyle = "#a8651a";
    d.fillRect(0, 0, W, H);
    const moss = new Image();
    // Only while the wall is untouched, or late moss would grow back over it.
    moss.onload = () => { if (!raf && !drops.length) d.drawImage(moss, 0, 0, W, H); };
    moss.src = ART.grime;
    let drops: Drop[] = [];
    let raf = 0;
    let frame = 0;
    let from: { x: number; y: number } | null = null;

    const measure = () => {
      const px = d.getImageData(0, 0, W, H).data;
      let clear = 0, n = 0;
      for (let i = 3; i < px.length; i += 4 * 37) { n++; if (px[i] < 80) clear++; }
      if (clear / n >= CLEAN_AT) finish.current();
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
          const g = d.createRadialGradient(cx, cy, 14, cx, cy, 54);
          g.addColorStop(0, "rgba(0,0,0,.75)");
          g.addColorStop(1, "rgba(0,0,0,0)");
          d.fillStyle = g;
          d.fillRect(cx - 54, cy - 54, 108, 108);
        }
        from = { x, y };
        for (let i = 0; i < 5; i++) {
          const turn = Math.random() * 6.3, v = 1.5 + Math.random() * 4.5;
          drops.push({ x, y, vx: Math.cos(turn) * v, vy: Math.sin(turn) * v - 1.5, life: 1 });
        }
        if (frame % 12 === 0) measure();
      } else from = null;
      w.clearRect(0, 0, W, H);
      if (on) {
        w.lineCap = "round";
        for (const [lw, col] of [[14, "#1746a8"], [8, "#fff"]] as const) {
          w.lineWidth = lw;
          w.strokeStyle = col;
          w.beginPath();
          w.moveTo(W - 30, H + 10);
          w.quadraticCurveTo((x + W) / 2, Math.min(y, H - 70) - 46, x, y);
          w.stroke();
        }
      }
      drops = drops.filter((p) => p.life > 0);
      w.fillStyle = "#fff";
      for (const p of drops) {
        p.x += p.vx; p.y += p.vy; p.vy += 0.28; p.life -= 0.035;
        w.beginPath(); w.arc(p.x, p.y, Math.max(0, p.life) * 4.5, 0, 7); w.fill();
      }
      if (aim.current.on || drops.length) raf = requestAnimationFrame(tick);
      else { raf = 0; w.clearRect(0, 0, W, H); measure(); }
    };
    wake.current = () => { if (!raf) raf = requestAnimationFrame(tick); };
    return () => cancelAnimationFrame(raf);
  }, []);

  /* Sweep the whole wall once, for a keyboard or a tired hand. */
  useEffect(() => {
    if (!rinse) return;
    let raf = 0;
    const t0 = performance.now();
    const sweep = (now: number) => {
      const t = (now - t0) / 2600;
      if (t >= 1) { aim.current.on = false; return; }
      const row = Math.floor(t * 6);
      const along = t * 6 - row;
      aim.current = { on: true, x: (row % 2 ? 1 - along : along) * W, y: 26 + row * 54 };
      wake.current();
      raf = requestAnimationFrame(sweep);
    };
    raf = requestAnimationFrame(sweep);
    return () => cancelAnimationFrame(raf);
  }, [rinse]);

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

  return (
    <div className={`g-bidet${done ? " is-done" : ""}`} style={{ backgroundImage: `url(${ART.tiles})` }}
      onPointerDown={done ? undefined : start} onPointerMove={done ? undefined : move} onPointerUp={stop} onPointerCancel={stop}>
      <ul>
        {reports.map((r) => (
          <li key={r.id}>
            <p>
              <strong>{r.place}</strong>
              <span>{r.bidet ? "Has a bidet" : "Only a dipper"}</span>
              <span>Rated {r.ratings.join(", ")}</span>
              <span>Nearest pin {r.nearest < 1000 ? `${r.nearest} m` : `${Math.round(r.nearest / 1000)} km`}</span>
            </p>
            <div role="group" aria-label={`Report from ${r.place}`}>
              {([true, false] as const).map((yes) => (
                <button key={String(yes)} disabled={!done} aria-pressed={calls[r.id] === yes} onClick={() => onCall(r.id, yes)}>{yes ? "Approve" : "Reject"}</button>
              ))}
            </div>
          </li>
        ))}
      </ul>
      <canvas ref={dirt} width={W} height={H} aria-hidden="true" />
      <canvas ref={water} width={W} height={H} aria-hidden="true" />
    </div>
  );
}

export function useBidet({ shift }: Play): Game {
  const { job } = jobOf(shift, "san-bidet-cebu");
  const { day } = shift.jobs;
  const [calls, setCalls] = useDaily<Record<number, boolean>>(day, () => ({}));
  /** Stays true: a report that has been read can't be covered again. */
  const [done, setDone] = useDaily(day, () => false);
  const [rinse, setRinse] = useDaily(day, () => 0);
  const ready = done && job.reports.every((r) => r.id in calls);
  return {
    answer: ready ? { approve: job.reports.filter((r) => calls[r.id]).map((r) => r.id) } : undefined,
    hand: "Send to the map",
    extra: !done && <button onClick={() => setRinse(rinse + 1)}>Wash it for me</button>,
    status: <p>{done ? "Approve or reject all four. " : "Press and drag across the wall to wash it. "}<span className="fine">Sample reports.</span></p>,
    // eslint-disable-next-line @next/next/no-img-element -- part of the drawing
    poster: <div className="g-bidet" style={{ backgroundImage: `url(${ART.tiles})` }}>{!done && <img src={ART.grime} alt="" />}</div>,
    board: <Wall key={day} reports={job.reports} calls={calls} onCall={(id, yes) => setCalls((c) => ({ ...c, [id]: yes }))} done={done} onDone={() => setDone(true)} rinse={rinse} />,
  };
}
