"use client";
/**
 * The ride: one long picture of Cebu, from the sea to the city at night and
 * round to the next morning. Scrolling drives it sideways.
 *
 * One number drives everything. `x` follows the page's scroll, and the
 * layers, the wheels, the light and each stop's words are all functions of it,
 * so reversing or jumping never has an animation to wait for. It is written
 * straight to the elements; React only hears about it when the stop changes.
 *
 * The three layouts are described in lib/ride.ts. All use the same markup.
 */
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { personal } from "@/lib/data/personal";
import { projects } from "@/lib/data/projects";
import { IN_FILE } from "@/lib/in-file";
import { PLAYABLE, RIDE_QUERY, STOPS, WIDE_QUERY, type PlayableId, type StopId } from "@/lib/ride";
import type { Jobs } from "@/lib/shift/jobs";
import { NAME, SITE, projectPath } from "@/lib/site";
import { honk } from "./honk";
import { ContactForm, ContactWords, CURRENT, DataBoard, DataSheet, DataWords, Faces, Fares, PapersBoard, PapersSheet, PapersWords, RolesBoard, RolesSheet, RoleWords } from "./info";
import { HandIn, Judged, JobText, type Game, type Play } from "./jobs";
import { Tiles } from "./Layers";
import { Sheet } from "./Sheet";
import { useShift } from "./useShift";
import { useBidet } from "./games/bidet";
import { useFrag } from "./games/frag";
import { useIrreg } from "./games/irreg";
import { useIsko } from "./games/isko";
import { useKomyut } from "./games/komyut";
import { usePitik } from "./games/pitik";
import { ART, KOMYUT_APP, LAG, LENGTH, NIGHT, SHOTS, SIGNS, TILE, box } from "./world";

/** How far the road moves for each pixel scrolled. */
const RATE = 1.25;
const LAST = STOPS.length - 1;
const SLATS = 14;
/** These two are painted on a wall rather than hung over the app, so there is nothing to turn round. */
const ON_WALL: PlayableId[] = ["komyut-ta-bai", "san-bidet-cebu"];

const useQuery = (query: string, onServer: boolean) => useSyncExternalStore(
  useCallback((heard) => {
    const mq = matchMedia(query);
    mq.addEventListener("change", heard);
    return () => mq.removeEventListener("change", heard);
  }, [query]),
  () => matchMedia(query).matches,
  () => onServer,
);

const isJob = (id: StopId): id is PlayableId => (PLAYABLE as readonly string[]).includes(id);
const centre = ([x, , w]: readonly number[]) => x + w / 2;

function useGames(play: Play): Record<PlayableId, Game> {
  return {
    pitik: usePitik(play),
    "frag-avenue": useFrag(play),
    "komyut-ta-bai": useKomyut(play),
    irregskolar: useIrreg(play),
    iskoarena: useIsko(play),
    "san-bidet-cebu": useBidet(play),
  };
}

/** The app's screen, painted on slats that turn edge-on to show the job behind. */
function Shot({ id, name, open, near, onClick }: { id: StopId; name: string; open: boolean; near: boolean; onClick: () => void }) {
  return (
    <button className={`shot${open ? " is-open" : ""}`} onClick={onClick} tabIndex={open ? -1 : 0} aria-hidden={open} aria-label={`${name}'s screen. Take its job`}>
      {Array.from({ length: SLATS }, (_, i) => (
        <i key={i} style={{
          left: `${(i / SLATS) * 100}%`, width: `${100 / SLATS + 0.05}%`, transitionDelay: `${i * 28}ms`,
          backgroundImage: near ? `url(${SHOTS[id]})` : undefined, backgroundSize: `${SLATS * 100}% 100%`, backgroundPosition: `${(i / (SLATS - 1)) * 100}% 0`,
        }} />
      ))}
    </button>
  );
}

/** One place on the road, standing still, for the ordinary page. */
function Still({ at, children }: { at: number; children?: React.ReactNode }) {
  const shift = (lag: number) => ({ transform: `translateX(calc(50vw - var(--H) * ${(at - lag * (at - 1300)) / 1000}))` });
  return (
    <div className="band">
      <div className="lay" style={shift(LAG.far)}><Tiles layer="far" from={at - LAG.far * (at - 1300) - 1500} to={at - LAG.far * (at - 1300) + 1500} /></div>
      {at < 9000 && <div className="lay" style={shift(LAG.name)}><b aria-hidden="true">{NAME}</b></div>}
      <div className="lay" style={shift(0)}><Tiles layer="near" from={at - 1500} to={at + 1500} />{children}</div>
      <div className="lay front" style={shift(0)}><Tiles layer="front" from={at - 1500} to={at + 1500} /></div>
    </div>
  );
}

type Open = "stops" | "faces" | "contact" | "data" | "experience" | "papers" | `job:${PlayableId}` | `why:${PlayableId}`;

export default function Ride({ jobs }: { jobs: Jobs }) {
  const rides = useQuery(RIDE_QUERY, true);
  const wide = useQuery(WIDE_QUERY, true);
  const shift = useShift(jobs);
  const games = useGames({ shift, wide });
  const [active, setActive] = useState(0);
  /** Screens arrive one stop ahead of the visitor. */
  const [reach, setReach] = useState(1);
  const [turned, setTurned] = useState<Partial<Record<PlayableId, boolean>>>({});
  const [work, setWork] = useState(0);
  const [role, setRole] = useState(CURRENT);
  const [sheets, setSheets] = useState<Open[]>([]);
  const show = (s: Open) => setSheets((all) => [...all.filter((o) => o !== s), s]);
  const hide = (s: Open) => setSheets((all) => all.filter((o) => o !== s));

  const view = useRef<HTMLElement>(null);
  const length = useRef<HTMLDivElement>(null);
  /** Set by the drive below: takes the page to a stop. */
  const drive = useRef<(stop: number, instant?: boolean) => void>(() => {});
  const here = useRef(0);

  useEffect(() => {
    const html = document.documentElement;
    html.classList.toggle("is-ride", rides);
    html.classList.toggle("is-wide", wide);
    const root = view.current;
    const post = length.current;
    if (!root || !post) return;
    const $ = <T extends HTMLElement = HTMLElement>(q: string) => root.querySelector<T>(q)!;
    const words = [...root.querySelectorAll<HTMLElement>(".ledge")];
    const arrive = (i: number) => {
      here.current = i;
      setActive(i);
      setReach((r) => Math.max(r, i + 1));
    };

    if (!rides) {
      post.style.height = "";
      words.forEach((w) => { w.style.transform = ""; });
      html.classList.remove("is-night");
      const tops = () => words.map((w) => w.parentElement!.getBoundingClientRect().top);
      drive.current = (i) => scrollTo({ top: Math.max(0, tops()[i] + scrollY - 56), behavior: "instant" });
      const onScroll = () => {
        const at = tops().findLastIndex((t) => t < innerHeight * 0.4);
        if (Math.max(0, at) !== here.current) arrive(Math.max(0, at));
      };
      addEventListener("scroll", onScroll, { passive: true });
      if (here.current) drive.current(here.current);
      return () => removeEventListener("scroll", onScroll);
    }

    const band = $(".band"), far = $(".lay.is-far"), name = $(".lay.is-name"), near = $(".lay.is-near"), front = $(".lay.front");
    const jeep = $(".jeep"), body = $(".jeep img"), wheels = [...root.querySelectorAll<HTMLElement>(".jeep u")];
    const tiles = [...root.querySelectorAll<HTMLImageElement>("img[data-src]")]
      .map((el) => ({ el, from: Number(el.dataset.at), lag: far.contains(el) ? LAG.far : 0 }));
    let unit = 1, seen = 0, end = 0, starts: number[] = [];
    let x = -1, was = -1, raf = 0, last = 0, roll = 0;

    const target = () => Math.min(end, scrollY * RATE);
    const measure = () => {
      const now = band.clientHeight / 1000;
      if (now === unit && innerWidth === seen) return;
      unit = now;
      seen = innerWidth;
      end = LENGTH * unit - seen;
      starts = STOPS.map(({ id }) => {
        if (id === "start") return 0;
        const at = centre(id === "komyut-ta-bai" && !wide ? KOMYUT_APP : SIGNS[id]) * unit - seen / 2;
        return Math.max(0, Math.min(end, at));
      });
      post.style.height = `calc(${end / RATE}px + 100lvh)`;
      // A new window size moves every stop: stay at the same one.
      if (x >= 0) drive.current(here.current, true);
      was = -1;
    };
    drive.current = (i, instant) => {
      const stop = Math.max(0, Math.min(LAST, i));
      scrollTo({ top: starts[stop] / RATE, behavior: instant ? "instant" : "smooth" });
      if (instant) x = target();
    };

    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(50, t - last);
      last = t;
      const to = target();
      x += (to - x) * (1 - Math.exp(-dt / 110));
      if (Math.abs(to - x) < 0.1) x = to;
      if (x === was) return;
      const step = was < 0 ? 0 : x - was;
      was = x;

      far.style.transform = `translate3d(${-x * (1 - LAG.far)}px,0,0)`;
      name.style.transform = `translate3d(${-x * (1 - LAG.name)}px,0,0)`;
      near.style.transform = front.style.transform = `translate3d(${-x}px,0,0)`;
      for (const { el, from, lag } of tiles) {
        const left = (x * (1 - lag)) / unit, right = left + seen / unit;
        if (!el.hasAttribute("src") && from < right + 4200 && from + TILE > left - 1500) el.src = el.dataset.src!;
        el.style.visibility = from < right + 300 && from + TILE > left - 300 ? "" : "hidden";
      }
      roll += step / (unit * 32);
      wheels.forEach((w) => { w.style.transform = `rotate(${roll}rad)`; });
      body.style.transform = `translateY(${Math.sin(x / 46) * Math.min(2, Math.abs(step) / 6)}px)`;

      // Each stop's words ride in with its sign, wait while you are there, and ride out again.
      let at = 0;
      starts.forEach((s, i) => {
        const past = x - s;
        const gap = Math.abs((starts[i + (past < 0 ? -1 : 1)] ?? s + Math.sign(past || 1) * 1e6) - s) || 1;
        const hold = gap * 0.36;
        const out = Math.min(seen * 1.1, Math.max(0, Math.abs(past) - hold) * (seen / (gap - 2 * hold)));
        if (Math.abs(past) <= gap / 2) at = i;
        words[i].style.transform = `translate3d(${-Math.sign(past) * out}px,0,0)`;
      });
      if (at !== here.current) arrive(at);
      const middle = (x + seen / 2) / unit;
      html.classList.toggle("is-night", middle > NIGHT[0] && middle < NIGHT[1]);
      jeep.classList.toggle("is-lit", middle > NIGHT[0] && middle < NIGHT[1]);
    };

    measure();
    if (here.current) drive.current(here.current, true);
    x = target();
    raf = requestAnimationFrame(frame);
    addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", measure);
      html.classList.remove("is-night");
    };
  }, [rides, wide]);

  const go = useCallback((i: number, instant?: boolean) => drive.current(i, instant), []);
  const visit = (e: React.MouseEvent, id: StopId) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    const i = STOPS.findIndex((s) => s.id === id);
    history.pushState(null, "", i ? `#${id}` : location.pathname);
    hide("stops");
    go(i);
    document.getElementById(id)?.focus({ preventScroll: true });
  };

  /* ── an address with a stop in it, and the back button ── */
  useEffect(() => {
    const follow = (instant: boolean) => {
      const i = STOPS.findIndex((s) => s.id === location.hash.slice(1));
      if (i > 0) go(i, instant);
    };
    const frame = requestAnimationFrame(() => follow(true));
    const onPop = () => follow(false);
    addEventListener("popstate", onPop);
    return () => { cancelAnimationFrame(frame); removeEventListener("popstate", onPop); };
  }, [go]);

  /* ── keyboard: the arrows drive a stop at a time, and tabbing to something off screen drives there ── */
  useEffect(() => {
    if (!rides) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || document.querySelector("dialog[open]")) return;
      if ((e.target as HTMLElement).closest?.("input, textarea")) return;
      const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!step) return;
      e.preventDefault();
      go(Math.max(0, Math.min(LAST, here.current + step)));
    };
    const onFocus = (e: FocusEvent) => {
      const el = e.target as HTMLElement;
      const stop = Number(el.closest<HTMLElement>("[data-stop]")?.dataset.stop ?? -1);
      if (stop >= 0 && stop !== here.current && el.matches(":focus-visible")) go(stop, true);
    };
    addEventListener("keydown", onKey);
    addEventListener("focusin", onFocus);
    return () => { removeEventListener("keydown", onKey); removeEventListener("focusin", onFocus); };
  }, [rides, go]);

  const total = shift.log.fares.reduce((a, b) => a + b, 0);
  const paid = shift.log.fares.filter(Boolean).length;
  const resume = IN_FILE
    ? <button onClick={() => show("faces")}>Résumé</button>
    : <a href="/resume.pdf" target="_blank" rel="noopener noreferrer">Résumé</a>;

  const take = (id: PlayableId) => {
    if (wide) setTurned({ ...turned, [id]: true });
    else show(`job:${id}`);
  };
  const playing = (id: PlayableId) => wide && (ON_WALL.includes(id) || !!turned[id]);

  /** What hangs on a stop's sign. */
  const face = (id: StopId) => {
    if (isJob(id)) {
      const p = projects.find((q) => q.id === id)!;
      const { board, poster } = games[id];
      if (ON_WALL.includes(id)) return wide ? <div className="board">{board}</div> : <button className="poster" onClick={() => take(id)} aria-label={`Take ${p.name}'s job`}>{poster}</button>;
      return (
        <>
          {playing(id) && <div className="board">{board}</div>}
          <Shot id={id} name={p.name} open={playing(id)} near={!rides || STOPS.findIndex((s) => s.id === id) <= reach} onClick={() => take(id)} />
        </>
      );
    }
    if (id === "contact") return wide ? <div className="board"><ContactForm /></div> : <button className="poster is-hello" onClick={() => show("contact")}>Say hello</button>;
    if (id === "data") return <div className="board"><DataBoard at={work} onPick={setWork} /></div>;
    if (id === "experience") return <div className="board"><RolesBoard at={role} onPick={setRole} /></div>;
    return <div className="board"><PapersBoard /></div>;
  };

  const sign = (id: StopId, i: number) => id !== "start" && (
    <div key={id} className="sign" data-stop={i} style={box(SIGNS[id])}>{face(id)}</div>
  );
  const komyut = projects.find((p) => p.id === "komyut-ta-bai")!;
  const komyutApp = (
    <a className="sign" data-stop="3" style={box(KOMYUT_APP)} href={komyut.live} target="_blank" rel="noopener noreferrer" aria-label={`Open ${komyut.name}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- hangs in the drawing */}
      {(!rides || reach >= 3) && <img src={SHOTS["komyut-ta-bai"]} alt="" />}
    </a>
  );

  /** The words under each stop. */
  const words = (id: StopId, i: number) => {
    if (id === "start") {
      return (
        <>
          <h1>{NAME}</h1>
          <div><p>{personal.intro}</p></div>
          <div className="do">
            <a className="go" href="#pitik" onClick={(e) => visit(e, "pitik")}>Start the ride</a>
            <p>Every stop is something I built. Six have a job to do. A server checks it and pays a fare.</p>
          </div>
        </>
      );
    }
    if (isJob(id)) {
      const p = projects.find((q) => q.id === id)!;
      const on = playing(id);
      return (
        <>
          <div>
            <h2>{p.name}</h2>
            <p>{p.tagline.replace(" — ", ": ")}.</p>
            <p className="row">
              {p.live && <a href={p.live} target="_blank" rel="noopener noreferrer">Open the app</a>}
              <a href={(IN_FILE ? SITE : "") + projectPath(p)}>How it works</a>
              <a href={p.github} target="_blank" rel="noopener noreferrer">Source</a>
            </p>
          </div>
          <div>
            {on ? <JobText stop={id} game={games[id]} shift={shift} onWhy={() => show(`why:${id}`)} />
              : <><p className="fine">Today&apos;s job</p><p className="ask">{shift.jobs[id].ask}</p>{shift.log.fares[i - 1] > 0 && <p><b>₱{shift.log.fares[i - 1]} paid.</b></p>}</>}
          </div>
          <div className="do">
            {on ? <HandIn stop={id} game={games[id]} shift={shift} /> : <button className="go" onClick={() => take(id)}>Take the job</button>}
            {on && !ON_WALL.includes(id) && <button onClick={() => setTurned({ ...turned, [id]: false })}>Back to the app&apos;s screen</button>}
          </div>
        </>
      );
    }
    if (id === "data") return <><div><h2>Data + AI</h2><p><button className="link" onClick={() => show("data")}>Read about all five</button></p></div><DataWords at={work} /></>;
    if (id === "experience") return <><div><h2>Experience</h2><p><button className="link" onClick={() => show("experience")}>See every role</button></p></div><RoleWords at={role} /></>;
    if (id === "papers") {
      return (
        <>
          <div><h2>Papers</h2><p>Certificates, school, and what I work with.</p></div><PapersWords />
          <div className="do"><p>Mostly TypeScript, Next.js, Postgres, Python and n8n.</p><button onClick={() => show("papers")}>All my tools and certificates</button></div>
        </>
      );
    }
    return (
      <>
        <div><h2>Say hello</h2><p className="row">{resume}{IN_FILE && <button onClick={() => show("faces")}>This page is also a photo</button>}</p></div>
        <ContactWords />
        <div className="do">
          {!wide && <button className="go" onClick={() => show("contact")}>Write to me</button>}
          <Fares shift={shift} />
        </div>
      </>
    );
  };
  const ledge = (id: StopId, i: number) => (
    <section key={id} id={id} className={`ledge is-${id}`} data-stop={i} tabIndex={-1} aria-label={STOPS[i].name}>{words(id, i)}</section>
  );

  return (
    <div className="ride">
      <a className="skip" href="#pitik" onClick={(e) => visit(e, "pitik")}>Skip to the projects</a>
      <nav className="route" aria-label="Stops">
        <ol>
          {STOPS.map((s, i) => (
            <li key={s.id}><a href={i ? `#${s.id}` : "/"} onClick={(e) => visit(e, s.id)} aria-current={i === active ? "location" : undefined}>{s.name}</a></li>
          ))}
        </ol>
        <button className="route-now" aria-haspopup="dialog" onClick={() => show("stops")}><b>{STOPS[active].name}</b> All stops</button>
        <span className="route-cv">{resume}</span>
        <b role="status" aria-label={`${total} pesos earned, ${paid} of ${PLAYABLE.length} jobs paid`}>₱{total}</b>
      </nav>

      <main className="view" ref={view}>
        {rides ? (
          <>
            <div className="band">
              <div className="lay is-far"><Tiles layer="far" /></div>
              <div className="lay is-name"><b aria-hidden="true">{NAME}</b></div>
              <div className="lay is-near"><Tiles layer="near" />{komyutApp}{STOPS.map(({ id }, i) => sign(id, i))}</div>
              <div className="lay front"><Tiles layer="front" /></div>
              <div className="jeep">
                <i aria-hidden="true" />
                {/* eslint-disable-next-line @next/next/no-img-element -- drawn at its own size */}
                <img src={ART.jeep} alt="" /><u /><u />
                <button onClick={honk} aria-label="Honk" />
              </div>
            </div>
            <div className="under">{STOPS.map(({ id }, i) => ledge(id, i))}</div>
          </>
        ) : STOPS.map(({ id }, i) => (
          <div key={id} className="still">
            <Still at={id === "start" ? 1300 : centre(SIGNS[id])}>{sign(id, i)}</Still>
            {ledge(id, i)}
          </div>
        ))}
      </main>
      <div ref={length} aria-hidden="true" />

      <Sheet open={sheets.includes("stops")} onClose={() => hide("stops")} title="Stops">
        <ol className="stops">
          {STOPS.map((s, i) => (
            <li key={s.id}><a href={i ? `#${s.id}` : "/"} onClick={(e) => visit(e, s.id)} aria-current={i === active ? "location" : undefined}>{s.name}{isJob(s.id) && shift.log.fares[i - 1] > 0 && <b>₱{shift.log.fares[i - 1]}</b>}</a></li>
          ))}
          <li>{resume}</li>
        </ol>
      </Sheet>
      <Sheet open={sheets.includes("data")} onClose={() => hide("data")} title="Data + AI"><DataSheet /></Sheet>
      <Sheet open={sheets.includes("experience")} onClose={() => hide("experience")} title="Experience"><RolesSheet /></Sheet>
      <Sheet open={sheets.includes("papers")} onClose={() => hide("papers")} title="Papers"><PapersSheet /></Sheet>
      {!wide && <Sheet open={sheets.includes("contact")} onClose={() => hide("contact")} title="Say hello"><ContactForm /></Sheet>}
      {IN_FILE && <Sheet open={sheets.includes("faces")} onClose={() => hide("faces")} title="This page is also a photo"><Faces /></Sheet>}
      {PLAYABLE.map((id) => {
        const p = projects.find((q) => q.id === id)!;
        const job = sheets.includes(`job:${id}`) && !wide, why = sheets.includes(`why:${id}`);
        return [
          !wide && (
            <Sheet key={id} open={job} onClose={() => hide(`job:${id}`)} title={p.name} kind={`is-job is-${id}`}>
              {job && <>
                <div className="sheet-ask"><JobText stop={id} game={games[id]} shift={shift} onWhy={() => show(`why:${id}`)} /></div>
                <div className="board">{games[id].board}</div>
                <HandIn stop={id} game={games[id]} shift={shift} />
              </>}
            </Sheet>
          ),
          <Sheet key={`${id}-why`} open={why} onClose={() => hide(`why:${id}`)} title="How it was judged">{why && <Judged stop={id} shift={shift} />}</Sheet>,
        ];
      })}
    </div>
  );
}
