"use client";
import { useEffect, useRef } from "react";
import { LOOK_NAMES } from "@/lib/shift/data";
import { useDaily, type Game, type Play } from "../jobs";
import { ART } from "../world";

/**
 * A look is data, the way the real app does it: three tone curves baked into
 * lookup tables, then one pass over the pixels.
 */
type Curve = [lift: number, gamma: number, gain: number];
const LOOKS: { sat: number; r: Curve; g: Curve; b: Curve }[] = [
  { sat: 1, r: [0, 1, 1], g: [0, 1, 1], b: [0, 1, 1] },
  { sat: 1.5, r: [0.02, 0.86, 1.06], g: [0, 1, 1], b: [0.05, 1.15, 0.92] },
  { sat: 0.55, r: [0.16, 0.9, 0.86], g: [0.11, 1, 0.8], b: [0.09, 1.2, 0.62] },
  { sat: 0.8, r: [0, 1.7, 0.55], g: [0.02, 1.3, 0.7], b: [0.14, 0.7, 1] },
  { sat: 0, r: [0.04, 1.3, 1.08], g: [0.04, 1.3, 1.06], b: [0.03, 1.3, 1] },
];
const bake = ([lift, gamma, gain]: Curve) =>
  Uint8ClampedArray.from({ length: 256 }, (_, i) => (lift + Math.pow(i / 255, gamma) * (gain - lift)) * 255);
const LUTS = LOOKS.map((l) => ({ sat: l.sat, r: bake(l.r), g: bake(l.g), b: bake(l.b) }));

/* The judge measures in these pixels; the canvas has twice as many. */
const W = 288, H = 192, SHARP = 2;
const JEEP = { w: 92, h: 42 };
const LAP = 5200; // ms for the jeepney to cross the frame

function develop(c: CanvasRenderingContext2D, look: number) {
  if (look === 0) return;
  const lut = LUTS[look];
  const img = c.getImageData(0, 0, c.canvas.width, c.canvas.height);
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

const load = (src: string) => new Promise<HTMLImageElement>((ok, no) => {
  const im = new Image();
  im.onload = () => ok(im);
  im.onerror = no;
  im.src = src;
});
const sheet = (w: number, h: number) => {
  const el = document.createElement("canvas");
  el.width = w * SHARP;
  el.height = h * SHARP;
  const c = el.getContext("2d", { willReadFrequently: true })!;
  c.scale(SHARP, SHARP);
  return c;
};

/** The bridge at sunrise and the jeepney, each developed once per look, so a frame is only two copies. */
async function studio() {
  const [sky, bridge, jeep] = await Promise.all([ART.sky, ART.bridge, ART.jeep].map(load));
  const kept = new Map<number, [HTMLCanvasElement, HTMLCanvasElement]>();
  return (look: number) => {
    let pair = kept.get(look);
    if (!pair) {
      const k = sky.naturalHeight / 1000;
      const back = sheet(W, H);
      back.drawImage(sky, 560 * k, 0, 1500 * k, 1000 * k, 0, 0, W, H);
      back.drawImage(bridge, 2350 * k, 0, 1500 * k, 1000 * k, 0, 0, W, H);
      back.fillStyle = "#141414";
      back.fillRect(0, H - 17, W, 17);
      develop(back, look);
      const car = sheet(JEEP.w, JEEP.h);
      car.drawImage(jeep, 0, 0, JEEP.w, JEEP.h);
      for (const x of [0.221, 0.834]) {
        for (const [r, ink] of [[7.6, "#141414"], [6, "#fff6e0"], [4.4, "#e2301b"], [2, "#ffd200"]] as const) {
          car.fillStyle = ink;
          car.beginPath();
          car.arc(x * JEEP.w, 34.2, r, 0, 7);
          car.fill();
        }
      }
      develop(car, look);
      kept.set(look, (pair = [back.canvas, car.canvas]));
    }
    return pair;
  };
}

type Shot = { id: number; src: string; look: number; offset: number };

function Camera({ look, onLook, shots, onShot }: { look: number; onLook: (i: number) => void; shots: Shot[]; onShot: (s: Shot) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const subject = useRef(0);
  const now = useRef(look);

  useEffect(() => {
    const el = canvas.current;
    const c = el?.getContext("2d");
    if (!el || !c) return;
    let live = true;
    let raf = 0;
    let io: IntersectionObserver | undefined;
    let still = () => {};
    void studio().then((film) => {
      if (!live) return;
      const draw = (t: number) => {
        const [back, car] = film(now.current);
        const x = ((t % LAP) / LAP) * (W + 130) - 110;
        c.setTransform(SHARP, 0, 0, SHARP, 0, 0);
        c.drawImage(back, 0, 0, W, H);
        c.drawImage(car, x, H - JEEP.h - 5 + Math.sin(t / 90) * 0.6, JEEP.w, JEEP.h);
        subject.current = x + JEEP.w / 2;
      };
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        // The jeepney is parked mid-frame, and redrawn when the look changes.
        still = () => draw(LAP * 0.5);
        still();
        el.addEventListener("relook", still);
        return;
      }
      const loop = (t: number) => { raf = requestAnimationFrame(loop); draw(t); };
      // The viewfinder sleeps whenever it is off screen.
      io = new IntersectionObserver(([e]) => {
        cancelAnimationFrame(raf);
        if (e.isIntersecting) raf = requestAnimationFrame(loop);
      });
      draw(LAP * 0.5);
      io.observe(el);
    }, () => {});
    return () => {
      live = false;
      io?.disconnect();
      cancelAnimationFrame(raf);
      el.removeEventListener("relook", still);
    };
  }, []);

  const pick = (i: number) => {
    now.current = i;
    onLook(i);
    canvas.current?.dispatchEvent(new Event("relook"));
  };
  const shoot = () => {
    if (!canvas.current) return;
    onShot({ id: Date.now(), src: canvas.current.toDataURL("image/jpeg", 0.85), look: now.current, offset: Math.round(subject.current - W / 2) });
  };

  return (
    <div className="g-pitik">
      <div className="view-finder">
        <canvas ref={canvas} width={W * SHARP} height={H * SHARP} role="img" aria-label="Live viewfinder: a jeepney driving past the Cordova bridge at sunrise" />
        <i aria-hidden="true" />
        {shots[0] && <u key={shots[0].id} aria-hidden="true" />}
      </div>
      <div className="g-side">
        <div className="looks" role="group" aria-label="Look">
          {LOOK_NAMES.map((name, i) => <button key={name} aria-pressed={i === look} onClick={() => pick(i)}>{name}</button>)}
        </div>
        <div className="g-shoot">
          <button className="shutter" onClick={shoot} aria-label="Take the photo" />
          <div className="prints" aria-live="polite">
            {shots.map((s) => (
              // eslint-disable-next-line @next/next/no-img-element -- a data URL made a moment ago
              <img key={s.id} src={s.src} alt={`Your photo, ${LOOK_NAMES[s.look]} look`} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function usePitik({ shift }: Play): Game {
  const { day } = shift.jobs;
  const [look, setLook] = useDaily(day, () => 0);
  const [shots, setShots] = useDaily<Shot[]>(day, () => []);
  const last = shots[0];
  return {
    board: <Camera look={look} onLook={setLook} shots={shots} onShot={(s) => setShots((was) => [s, ...was].slice(0, 3))} />,
    answer: last && { look: last.look, offset: last.offset },
    hand: "Hand in the photo",
    status: !last && <p className="fine">Five looks here, 37 in the app.</p>,
  };
}
