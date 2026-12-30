"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { LOOK_NAMES } from "@/lib/shift/data";
import { HandIn } from "../JobCard";

/**
 * A look is data, the way the real app does it: three tone curves baked into
 * lookup tables, then one pass over the pixels.
 */
type Look = { sat: number; r: Curve; g: Curve; b: Curve };
type Curve = [lift: number, gamma: number, gain: number];
const LOOKS: Look[] = [
  { sat: 1, r: [0, 1, 1], g: [0, 1, 1], b: [0, 1, 1] },
  { sat: 1.5, r: [0.02, 0.86, 1.06], g: [0, 1, 1], b: [0.05, 1.15, 0.92] },
  { sat: 0.55, r: [0.16, 0.9, 0.86], g: [0.11, 1, 0.8], b: [0.09, 1.2, 0.62] },
  { sat: 0.8, r: [0, 1.5, 0.75], g: [0.02, 1.15, 0.95], b: [0.12, 0.8, 1] },
  { sat: 0, r: [0.04, 1.3, 1.08], g: [0.04, 1.3, 1.06], b: [0.03, 1.3, 1] },
];
const bake = ([lift, gamma, gain]: Curve) =>
  Uint8ClampedArray.from({ length: 256 }, (_, i) => (lift + Math.pow(i / 255, gamma) * (gain - lift)) * 255);
const LUTS = LOOKS.map((l) => ({ sat: l.sat, r: bake(l.r), g: bake(l.g), b: bake(l.b) }));

const W = 288;
const H = 192;
const LAP = 5200; // ms for the little jeepney to cross the frame

function scene(c: CanvasRenderingContext2D, t: number) {
  const sky = c.createLinearGradient(0, 0, 0, 120);
  sky.addColorStop(0, "#3aa7d9");
  sky.addColorStop(1, "#ffd79a");
  c.fillStyle = sky;
  c.fillRect(0, 0, W, 122);
  c.fillStyle = "#ff8a4c";
  c.beginPath();
  c.arc(206, 84, 24, 0, 7);
  c.fill();
  c.fillStyle = "#4f9d8f";
  c.beginPath();
  c.moveTo(0, 122);
  c.quadraticCurveTo(60, 62, 130, 104);
  c.quadraticCurveTo(200, 78, W, 122);
  c.fill();
  c.fillStyle = "#1d7fa8";
  c.fillRect(0, 118, W, 32);
  c.fillStyle = "#ffe3b0";
  for (let i = 0; i < 9; i++) c.fillRect(180 + Math.sin(t / 500 + i * 2) * 12 + (i % 3) * 9, 121 + i * 3, 16, 1.5);
  c.fillStyle = "#4a4d5c";
  c.fillRect(0, 150, W, 42);
  c.fillStyle = "#ffc914";
  for (let i = 0; i < 6; i++) c.fillRect(i * 56 + 8, 172, 28, 3);
  // palm
  c.strokeStyle = "#7a5539";
  c.lineWidth = 6;
  c.beginPath();
  c.moveTo(38, 152);
  c.quadraticCurveTo(46, 100, 60, 58);
  c.stroke();
  c.strokeStyle = "#1f7f55";
  c.lineWidth = 5;
  const sway = Math.sin(t / 900) * 5;
  for (const [x, y] of [[-34, 6], [-26, -16], [2, -24], [28, -14], [36, 8]]) {
    c.beginPath();
    c.moveTo(60, 58);
    c.quadraticCurveTo(60 + x * 0.6, 48 + y, 60 + x + sway, 62 + y);
    c.stroke();
  }
  // jeepney
  const x = ((t % LAP) / LAP) * (W + 130) - 110;
  const y = 132 + Math.sin(t / 90) * 0.8;
  c.fillStyle = "#0d6b53";
  c.fillRect(x, y - 24, 72, 7);
  c.fillStyle = "#0b231d";
  c.fillRect(x + 4, y - 17, 66, 18);
  c.fillStyle = "#dfe7ee";
  for (let i = 0; i < 6; i++) c.fillRect(x + 4 + i * 13, y - 17, 2, 18);
  c.fillStyle = "#ffa91f";
  c.fillRect(x, y, 92, 22);
  c.fillStyle = "#e8344f";
  c.fillRect(x, y + 11, 92, 4);
  c.fillStyle = "#15161c";
  for (const wx of [18, 74]) {
    c.beginPath();
    c.arc(x + wx, y + 24, 8, 0, 7);
    c.fill();
  }
  return x + 46; // centre of the subject
}

function develop(c: CanvasRenderingContext2D, look: number) {
  if (look === 0) return;
  const lut = LUTS[look];
  const img = c.getImageData(0, 0, W, H);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const luma = d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114;
    const s = (v: number) => Math.max(0, Math.min(255, Math.round(luma + (v - luma) * lut.sat)));
    d[i] = lut.r[s(d[i])];
    d[i + 1] = lut.g[s(d[i + 1])];
    d[i + 2] = lut.b[s(d[i + 2])];
  }
  c.putImageData(img, 0, 0);
}

type Shot = { id: number; src: string; look: number; offset: number; tilt: number };

export default function PitikDemo() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const subject = useRef(0);
  const lookRef = useRef(0);
  const [look, setLook] = useState(0);
  const [shots, setShots] = useState<Shot[]>([]);

  useEffect(() => {
    const el = canvas.current;
    const c = el?.getContext("2d", { willReadFrequently: true });
    if (!el || !c) return;
    const draw = (t: number) => {
      subject.current = scene(c, t);
      develop(c, lookRef.current);
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // A still life: the jeepney is parked mid-frame, redrawn when the look changes.
      const still = () => draw(LAP * 0.5);
      still();
      el.addEventListener("relook", still);
      return () => el.removeEventListener("relook", still);
    }
    let raf = 0;
    let last = 0;
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      if (t - last < 32) return; // 30fps is plenty for a viewfinder
      last = t;
      draw(t);
    };
    // The viewfinder sleeps whenever it is off screen.
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) raf = requestAnimationFrame(loop);
    });
    draw(LAP * 0.5);
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  const pick = (i: number) => {
    lookRef.current = i;
    setLook(i);
    canvas.current?.dispatchEvent(new Event("relook"));
  };

  const shoot = () => {
    if (!canvas.current) return;
    const id = Date.now();
    setShots((s) => [
      { id, src: canvas.current!.toDataURL("image/jpeg", 0.85), look: lookRef.current,
        offset: Math.round(subject.current - W / 2), tilt: (id % 13) - 6 },
      ...s,
    ].slice(0, 3));
  };

  return (
    <div className="d-pitik">
      <div className="cam">
        <div className="cam-view">
          <canvas ref={canvas} width={W} height={H} role="img" aria-label="Live viewfinder: a jeepney driving past the sea at sunset" />
          <i className="cam-frame" aria-hidden />
          {shots[0] && (
            <motion.i key={shots[0].id} className="cam-flash" aria-hidden initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ duration: 0.35 }} />
          )}
        </div>
        <button className="cam-shutter" onClick={shoot} aria-label="Take the photo"><span /></button>
      </div>
      <div className="chips" role="group" aria-label="Look">
        {LOOKS.map((_, i) => (
          <button key={LOOK_NAMES[i]} className="chip" aria-pressed={i === look} onClick={() => pick(i)}>{LOOK_NAMES[i]}</button>
        ))}
      </div>
      <div className="prints" aria-live="polite">
        <AnimatePresence initial={false} mode="popLayout">
          {shots.map((s, i) => (
            <motion.figure
              key={s.id}
              className="print"
              drag
              dragSnapToOrigin
              whileDrag={{ scale: 1.15, zIndex: 9 }}
              initial={{ y: -150, rotate: 0, scale: 0.8 }}
              animate={{ y: 0, x: 0, rotate: s.tilt, scale: 1 }}
              exit={{ opacity: 0, y: 60 }}
              transition={{ type: "spring", stiffness: 210, damping: 18 }}
              style={{ zIndex: 5 - i }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- a data URL made a moment ago */}
              <img src={s.src} alt={`Your photo, ${LOOK_NAMES[s.look]} look`} draggable={false} />
              <figcaption>{LOOK_NAMES[s.look]}</figcaption>
            </motion.figure>
          ))}
        </AnimatePresence>
        {shots.length === 0 && <p className="demo-note">Wait for the jeepney, then press the shutter. Five looks here, 37 in the app.</p>}
      </div>
      <HandIn stop="pitik" answer={shots[0] && { look: shots[0].look, offset: shots[0].offset }}>Hand over the last photo</HandIn>
    </div>
  );
}
