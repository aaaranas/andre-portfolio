"use client";
/**
 * The ride: a portfolio you work a shift on. Each project is a passenger with
 * a job; useShift.ts keeps the score and src/lib/shift judges it.
 *
 * One number drives everything. Scroll progress goes through a spring, and
 * the road, the wheels, the sky and the skyline are all functions of that
 * spring, so reversing or jumping mid-move never has an animation to wait for.
 *
 * Layout has two modes, both from the same markup:
 *   sideways  (html.ride-h) the stops sit in one long row and vertical scroll
 *             drives past them. A spacer gives the page its scroll length.
 *   upright   phones, short windows and reduced motion: an ordinary page of
 *             stops, with the jeepney crossing the foot of the screen as a
 *             progress bar.
 */
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  AnimatePresence, animate, motion, useMotionValue, useMotionValueEvent,
  useReducedMotion, useScroll, useSpring, useTransform, useVelocity,
} from "motion/react";
import { personal } from "@/lib/data/personal";
import { projects } from "@/lib/data/projects";
import { IN_FILE } from "@/lib/in-file";
import { PLAYABLE, RIDE_QUERY, STOPS, type PlayableId } from "@/lib/ride";
import type { Jobs } from "@/lib/shift/jobs";
import { RideContext } from "./context";
import { useShift } from "./useShift";
import { honk } from "./honk";
import Jeep from "./Jeep";
import Road, { groundScale } from "./Road";
import World from "./World";
import { ProjectBoard } from "./Board";
import { Papers, SideStreets, Terminus, TripLog } from "./InfoBoards";
import PitikDemo from "./stops/Pitik";
import FragDemo from "./stops/Frag";
import KomyutDemo from "./stops/Komyut";
import IrregDemo from "./stops/Irreg";
import IskoDemo from "./stops/Isko";
import BidetDemo from "./stops/Bidet";

const DEMOS: Record<PlayableId, { skin: string; Demo: () => React.ReactNode }> = {
  pitik: { skin: "pitik", Demo: PitikDemo },
  "frag-avenue": { skin: "frag", Demo: FragDemo },
  "komyut-ta-bai": { skin: "komyut", Demo: KomyutDemo },
  irregskolar: { skin: "irreg", Demo: IrregDemo },
  iskoarena: { skin: "isko", Demo: IskoDemo },
  "san-bidet-cebu": { skin: "bidet", Demo: BidetDemo },
};

function subscribeMode(cb: () => void) {
  const mq = matchMedia(RIDE_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
/** The tyres touch about four fifths of the way down the road. */
const WHEEL_GROUND = groundScale(0.81);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (n: number) => Math.max(0, Math.min(1, n));

/** The name, one painted letter at a time. Letters hop when touched. */
function PaintedName() {
  return (
    <h1 className="name" aria-label={personal.name}>
      {["Andre", "Milan", "Arañas"].map((word, w) => (
        <span key={word} className="name-word" aria-hidden="true">
          {[...word].map((ch, i) => (
            <motion.span
              key={i} className="name-ch"
              initial={{ y: -46, rotate: (i % 2 ? 1 : -1) * 9 }}
              animate={{ y: 0, rotate: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 11, delay: 0.05 * i + 0.12 * w }}
              whileHover={{ y: -14, rotate: i % 2 ? 7 : -7, transition: { type: "spring", stiffness: 700, damping: 9 } }}
            >
              {ch}
            </motion.span>
          ))}
          {/* invisible in a flex row, but it keeps the name three words for anything reading the text */}
          {" "}
        </span>
      ))}
    </h1>
  );
}

/** Everyone's aboard: one burst of punched ticket paper. */
function Fiesta() {
  const bits = useMemo(
    () => Array.from({ length: 46 }, (_, i) => ({
      x: ((i * 37) % 100) - 50, r: (i * 83) % 720, d: (i % 9) * 0.05, s: 9 + (i % 5) * 3,
      c: ["#ffa91f", "#ff5a6e", "#0d3b32", "#7fd8b0", "#ffc2c0", "#fff"][i % 6],
    })), []);
  return (
    <div className="fiesta" aria-hidden="true">
      {bits.map((b, i) => (
        <motion.i key={i} style={{ width: b.s, height: b.s * 1.5, background: b.c }}
          initial={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
          animate={{ x: `${b.x}vw`, y: ["0vh", `${-45 - (i % 7) * 6}vh`, "30vh"], rotate: b.r, opacity: [1, 1, 0] }}
          transition={{ duration: 2.8, delay: b.d, ease: "easeOut", times: [0, 0.35, 1] }} />
      ))}
    </div>
  );
}

export default function Ride({ jobs }: { jobs: Jobs }) {
  const sideways = useSyncExternalStore(subscribeMode, () => matchMedia(RIDE_QUERY).matches, () => false);
  const calm = useReducedMotion() ?? false;
  const track = useRef<HTMLDivElement>(null);
  const spacer = useRef<HTMLDivElement>(null);
  const travel = useMotionValue(0);
  const [active, setActive] = useState(0);
  const shift = useShift(jobs);
  const [menu, setMenu] = useState(false);

  /* ── measure: how far is it from the first stop to the last? ── */
  useEffect(() => {
    document.documentElement.classList.toggle("ride-h", sideways);
    const el = track.current;
    const sp = spacer.current;
    if (!el || !sp) return;
    const measure = () => {
      const far = sideways ? Math.max(0, el.scrollWidth - innerWidth) : 0;
      sp.style.height = sideways ? `${far + innerHeight}px` : "0px";
      travel.set(far);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      removeEventListener("resize", measure);
      document.documentElement.classList.remove("ride-h");
    };
  }, [sideways, travel]);

  /* ── the one number ── */
  const { scrollY, scrollYProgress } = useScroll();
  const sprung = useSpring(scrollYProgress, { stiffness: 170, damping: 30, mass: 0.5, restDelta: 0.00005 });
  const progress = calm ? scrollYProgress : sprung;
  const distance = useTransform(() => (calm ? 0 : progress.get() * (travel.get() || 6000)));
  const trackX = useTransform(() => -progress.get() * travel.get());

  /* ── the jeepney ── */
  const arrive = useMotionValue(-130);
  useEffect(() => {
    if (calm) { arrive.set(0); return; }
    const run = animate(arrive, 0, { type: "spring", stiffness: 34, damping: 11, delay: 0.15 });
    return () => run.stop();
  }, [arrive, calm]);

  // 1 at the first stop, 0 once under way.
  const parked = useTransform(() => 1 - clamp01(distance.get() / (travel.get() ? 950 : 420)));
  const jeepX = useTransform(() => {
    const p = parked.get();
    const x = sideways ? lerp(4, 43, p) : lerp(progress.get() * 62, 9, p);
    return `${x + arrive.get()}vw`;
  });
  const jeepScale = useTransform(() => lerp(1, sideways ? 2.25 : 2.1, calm ? 0 : parked.get()));
  const speed = useVelocity(distance);
  const pitch = useSpring(useTransform(speed, [-3500, 0, 3500], [3.2, 0, -3.2]), { stiffness: 190, damping: 9 });
  const bounce = useSpring(useTransform(() => Math.sin(distance.get() / 55) * Math.min(2.2, Math.abs(speed.get()) / 500)), { stiffness: 500, damping: 14 });
  // Wheels roll without slipping: ground covered under the tyres, over their radius.
  // Summed step by step because the jeepney shrinks as it pulls away.
  const spin = useMotionValue(0);
  const ground = useTransform(() => distance.get() * WHEEL_GROUND + (parseFloat(jeepX.get()) / 100) * (typeof window === "undefined" ? 0 : innerWidth));
  useMotionValueEvent(ground, "change", (g) => {
    const step = g - (ground.getPrevious() ?? g);
    const width = document.querySelector<HTMLElement>(".jeep")?.offsetWidth ?? 0;
    const radius = (width * jeepScale.get() * 29) / 520;
    if (radius) spin.set(spin.get() + (step / radius) * (180 / Math.PI));
  });
  const lights = useTransform(progress, [0.68, 0.8], [0, 1]);
  const dashes = useTransform(distance, (d) => -(d % 160));

  /* ── which stop are we at? ── */
  const stopTops = useCallback(() => {
    return STOPS.map(({ id }) => {
      const el = document.getElementById(id);
      if (!el) return 0;
      if (!sideways) return el.getBoundingClientRect().top + window.scrollY - 76;
      const mid = el.offsetLeft + el.offsetWidth / 2 - innerWidth / 2;
      return Math.max(0, Math.min(travel.get(), mid));
    });
  }, [sideways, travel]);

  useMotionValueEvent(scrollY, "change", (y) => {
    const tops = stopTops();
    const reach = innerHeight * (sideways ? 0.5 : 0.4);
    let at = 0;
    tops.forEach((t, i) => { if (y >= t - reach) at = i; });
    // The last stops can share a scroll limit on tall screens.
    if (y >= document.documentElement.scrollHeight - innerHeight - 4) at = STOPS.length - 1;
    setActive(at);
  });

  const goTo = useCallback((id: string, behavior: ScrollBehavior = calm ? "instant" : "smooth") => {
    const i = STOPS.findIndex((s) => s.id === id);
    if (i < 0) return;
    scrollTo({ top: stopTops()[i], behavior });
  }, [calm, stopTops]);

  const visit = (e: React.MouseEvent, id: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    history.pushState(null, "", id === "sakay" ? location.pathname : `#${id}`);
    setMenu(false);
    goTo(id);
    document.getElementById(id)?.focus({ preventScroll: true });
  };

  /* ── arriving on a deep link: get off at that stop ── */
  useEffect(() => {
    const id = location.hash.slice(1);
    if (!id) return;
    // Wait for the sign lettering: the fallback face wraps differently, which
    // moves every stop below it.
    let live = true;
    let frame = 0;
    void document.fonts.ready.then(() => {
      if (live) frame = requestAnimationFrame(() => goTo(id, "instant"));
    });
    return () => { live = false; cancelAnimationFrame(frame); };
  }, [goTo]);

  /* ── a rotated tablet or resized window changes layout: stay at the same stop ── */
  const here = useRef(0);
  useEffect(() => { here.current = active; }, [active]);
  const layout = useRef(sideways);
  useEffect(() => {
    if (layout.current === sideways) return;
    layout.current = sideways;
    const id = STOPS[here.current].id;
    const frame = requestAnimationFrame(() => goTo(id, "instant"));
    return () => cancelAnimationFrame(frame);
  }, [sideways, goTo]);

  /* ── keyboard: ← → drive a stop at a time; tabbing off-screen brings the stop along ── */
  useEffect(() => {
    if (!sideways) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if ((e.target as HTMLElement).closest?.("input, textarea, select")) return;
      const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!step) return;
      e.preventDefault();
      goTo(STOPS[Math.max(0, Math.min(STOPS.length - 1, active + step))].id);
    };
    const onFocus = (e: FocusEvent) => {
      const el = e.target as HTMLElement;
      const stop = el.closest?.<HTMLElement>(".stop");
      if (!stop || el === stop) return;
      const r = el.getBoundingClientRect();
      if (r.left < 0 || r.right > innerWidth) goTo(stop.id, "instant");
    };
    addEventListener("keydown", onKey);
    addEventListener("focusin", onFocus);
    return () => { removeEventListener("keydown", onKey); removeEventListener("focusin", onFocus); };
  }, [sideways, active, goTo]);

  const { log } = shift;
  const aboard = useMemo(() => PLAYABLE.filter((_, i) => log.fares[i] > 0), [log]);
  const fares = log.fares.reduce((a, b) => a + b, 0);

  return (
    <RideContext.Provider value={{ aboard, fares, shift }}>
      <div className="ride">
        <a className="skip" href="#pitik" onClick={(e) => visit(e, "pitik")}>Skip to the projects</a>
        <World progress={progress} distance={distance} />
        <div className="road" aria-hidden="true"><motion.i style={{ x: dashes }} /><Road progress={progress} distance={distance} speed={speed} jeepX={jeepX} jeepScale={jeepScale} /></div>

        <header className="map">
          <a className="map-badge" href="#sakay" onClick={(e) => visit(e, "sakay")} aria-label="Back to the first stop">12K</a>
          <button className="map-toggle" aria-expanded={menu} aria-controls="route" onClick={() => setMenu(!menu)}>
            <b>{STOPS[active].name}</b> <span>{menu ? "Close" : "Stops"}</span>
          </button>
          <nav id="route" className={menu ? "is-open" : ""} aria-label="Stops">
            <ol>
              {STOPS.map((s, i) => (
                <li key={s.id} className={i < active ? "is-past" : i === active ? "is-here" : ""}>
                  <a href={`#${s.id}`} onClick={(e) => visit(e, s.id)} aria-current={i === active ? "location" : undefined}>
                    <i aria-hidden="true">{i === active && <motion.b layoutId="here" transition={{ type: "spring", stiffness: 380, damping: 28 }} />}</i>
                    <span>{s.name}</span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
          <span className="map-count" role="status">{aboard.length}/{PLAYABLE.length}<span> aboard</span>{fares > 0 && <b>₱{fares}</b>}</span>
          {IN_FILE
            ? <a className="map-link" href="#contact" onClick={(e) => visit(e, "contact")}>Résumé</a>
            : <a className="map-link" href="/resume.pdf" target="_blank" rel="noopener noreferrer">Résumé</a>}
        </header>

        <main className="stage">
          <motion.div className="track" ref={track} style={{ x: trackX }}>
            <section id="sakay" className="stop is-first" tabIndex={-1} aria-label="Start">
              <PaintedName />
              <div className="hero-copy">
                <p>{personal.bio}</p>
                <div className="hero-cta">
                  <a className="btn is-big" href="#pitik" onClick={(e) => visit(e, "pitik")}>Sakay na! Hop on</a>
                  <a className="btn is-paper" href="#experience" onClick={(e) => visit(e, "experience")}>Skip to my experience</a>
                </div>
                <p className="hero-hint">You&apos;re the conductor. Six passengers, six jobs, new every day, and a real server sets your fare.</p>
              </div>
            </section>
            {projects.map((p) => {
              const d = DEMOS[p.id as PlayableId];
              return d ? <ProjectBoard key={p.id} project={p} stop={p.id as PlayableId} skin={d.skin}><d.Demo key={shift.jobs.day} /></ProjectBoard> : null;
            })}
            <SideStreets />
            <TripLog />
            <Papers />
            <Terminus />
          </motion.div>
        </main>

        <div className="lane"><motion.div className="jeep" style={{ x: jeepX, scale: jeepScale }}>
          <Jeep spin={spin} pitch={pitch} bounce={bounce} lights={lights} progress={progress} ground={ground} aboard={aboard} />
          <button className="jeep-horn" onClick={() => { honk(); if (!calm) bounce.jump(-9); }} aria-label="Honk the horn" title="Beep beep" />
        </motion.div></div>
        <AnimatePresence>{shift.party && !calm && <Fiesta />}</AnimatePresence>
      </div>
      <div ref={spacer} aria-hidden="true" />
    </RideContext.Provider>
  );
}
