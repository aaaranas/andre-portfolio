/**
 * Judges one job. Everything the browser sends is untrusted, so each answer
 * is checked for shape first and then worked out again from the day's own
 * data; a score sent by the browser is never believed.
 */
import type { PlayableId } from "@/lib/ride";
import { AXES, CODES, FRAME, LINKS, LOOK_NAMES, POINTS, SUBJECTS, offered, standings, type College } from "./data";
import { jobsFor } from "./jobs";
import { bestSemesters, bestWeights, champion, dijkstra, leadOf, timeOf } from "./solve";

export const FULL_FARE = 20;
/** The shape of the answer is wrong. Becomes a 400. */
export class BadAnswer extends Error {}

export type Step = [did: string, got: string];
export type Reveal =
  | { kind: "route"; path: string[]; settled: string[] }
  | { kind: "season"; table: { code: College; points: number }[] };
export type Verdict = { ok: boolean; fare: number; say: string; steps: Step[]; reveal?: Reveal };

const need = (ok: unknown, why: string): void => { if (!ok) throw new BadAnswer(why); };
const isInt = (n: unknown, lo: number, hi: number): n is number => Number.isInteger(n) && (n as number) >= lo && (n as number) <= hi;
const hm = (m: number) => `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m`;
/** For jobs that are right or wrong: 20, 15, 10, then 5 for every try after. */
const byTry = (tries: number) => POINTS[Math.min(tries, POINTS.length) - 1];

type Judge = (a: Record<string, unknown>, day: string, tries: number) => Verdict;

const JUDGES: Record<PlayableId, Judge> = {
  pitik({ look, offset }, day) {
    need(isInt(look, 0, LOOK_NAMES.length - 1), "look must be 0 to 4");
    need(typeof offset === "number" && Number.isFinite(offset) && Math.abs(offset) <= 400, "offset must be a number of pixels");
    const want = jobsFor(day).pitik.look;
    const off = Math.round(Math.abs(offset as number));
    const framed = off < FRAME;
    const steps: Step[] = [
      ["Photo received", "None. It stayed in your browser, as it does in Pitik; only two numbers were sent"],
      ["Look", `${LOOK_NAMES[look as number]}, ${look === want ? "a match" : "not what they asked for"}`],
      ["Framing", `${off} px off centre, ${FRAME} allowed`],
    ];
    if (look !== want) return { ok: false, fare: 0, say: framed ? "Nice framing, but that isn't the look I meant." : "That isn't the look I meant. And where's the jeepney?", steps };
    if (!framed) return { ok: false, fare: 0, say: "Right look. Now get the jeepney in the frame!", steps };
    const fare = Math.max(8, FULL_FARE - Math.floor(off / 3));
    return { ok: true, fare, say: fare === FULL_FARE ? "Dead centre. I'm framing this one!" : "That's the one. Salamat!", steps };
  },

  "frag-avenue"({ weights }, day) {
    need(Array.isArray(weights) && weights.length === AXES.length && weights.every((w) => isInt(w, 1, 5)), "weights must be five whole numbers from 1 to 5");
    const { bottle } = jobsFor(day)["frag-avenue"];
    const mine = leadOf(bottle, weights as number[]);
    const best = bestWeights(bottle);
    const steps: Step[] = [
      ["Scored again", `${bottle} ${mine > 0 ? `leads by ${mine.toFixed(1)}` : `trails by ${(-mine).toFixed(1)}`}`],
      ["Searched", `All ${best.tried.toLocaleString("en")} slider settings`],
      ["Best lead possible", mine > 0 ? `${best.lead.toFixed(1)}, with ${best.weights.join(", ")}` : "Found. You'll see it once your bottle wins"],
    ];
    if (mine <= 0) return { ok: false, fare: 0, say: `It isn't even first! Think about what ${bottle} is good at.`, steps };
    const share = mine / best.lead;
    const fare = 8 + Math.floor(12 * share + 1e-6);
    return { ok: true, fare, say: fare === FULL_FARE ? "Nobody could have rigged it better." : "Ha! The numbers agree with me now.", steps };
  },

  "komyut-ta-bai"({ path }, day) {
    need(Array.isArray(path) && path.length >= 2 && path.length <= 16 && path.every((p) => typeof p === "string" && p.length < 24), "path must be a list of places");
    const { from, to, closed } = jobsFor(day)["komyut-ta-bai"];
    const mine = path as string[];
    need(mine[0] === from, `the trip starts in ${from}`);
    const total = timeOf(mine, closed);
    need(total !== undefined, "one of those legs doesn't run today");
    const links = LINKS.filter(([a, b]) => !(closed.includes(a) && closed.includes(b)));
    const best = dijkstra(from, to, links);
    const steps: Step[] = [
      ["Legs checked", `${mine.length - 1}, all running today`],
      ["Your time", hm(total!)],
    ];
    if (mine.at(-1) !== to) return { ok: false, fare: 0, say: `This isn't ${to}. Keep going!`, steps };
    steps.push(["Dijkstra", `Settled ${best.settled.length} places: ${best.settled.join(", ")}`], ["Fastest", hm(best.total)]);
    const perfect = total === best.total;
    const fare = perfect ? FULL_FARE : Math.max(5, Math.min(17, Math.round((FULL_FARE * best.total) / total!) - 2));
    return {
      ok: true, fare, steps, reveal: { kind: "route", path: [from, ...best.legs.map((l) => l.to)], settled: best.settled },
      say: perfect ? "Couldn't have gone faster. You know your island." : `We made it, but I hear there's a way that's ${total! - best.total} minutes shorter.`,
    };
  },

  irregskolar({ semesters }, day) {
    need(Array.isArray(semesters) && semesters.length >= 1 && semesters.length <= 24 && semesters.every((s) => Array.isArray(s) && s.length <= SUBJECTS.length && s.every((c) => typeof c === "string")), "semesters must be lists of subjects");
    const { passed, load, late } = jobsFor(day).irregskolar;
    const plan = semesters as string[][];
    const done = new Set(passed);
    plan.forEach((taking, i) => {
      need(taking.length <= load, `semester ${i + 1} is over the limit of ${load}`);
      need(new Set(taking).size === taking.length, `semester ${i + 1} lists a subject twice`);
      for (const code of taking) {
        const s = SUBJECTS.find((x) => x.code === code);
        need(s && !done.has(code), `semester ${i + 1} has a subject that can't be taken`);
        need(s!.needs.every((n) => done.has(n)), `${s!.code} is missing a prerequisite`);
        need(offered(code, late, i + 1), `${s!.code} isn't offered in semester ${i + 1}`);
      }
      taking.forEach((c) => done.add(c));
    });
    need(done.has("Thesis"), "the plan stops before the thesis");
    const best = bestSemesters(passed, load, late);
    const extra = plan.length - best.length;
    const steps: Step[] = [
      ["Prerequisites checked", `${plan.flat().length} subjects over ${plan.length} semesters, all allowed`],
      ["Breadth-first search", `${best.states.toLocaleString("en")} sets of passed subjects, one bitmask each`],
      ["Fewest semesters", extra ? `${best.length}: ${best.plan.map((s) => s.join(" + ") || "wait").join(", then ")}` : `${best.length}, same as yours`],
    ];
    return {
      ok: true, fare: Math.max(5, FULL_FARE - 6 * extra), steps,
      say: extra ? `I graduate! Though it could be done ${extra === 1 ? "a semester" : `${extra} semesters`} sooner.` : "That's the soonest there is. See you at graduation!",
    };
  },

  iskoarena({ winners }, day, tries) {
    const { college, played, today } = jobsFor(day).iskoarena;
    need(Array.isArray(winners) && winners.length === today.length && winners.every((w, i) => today[i].sides.includes(w as College)), "winners must name one side of each final");
    const finals = today.map(({ event, sides }, i) => ({ event, won: (winners as College[])[i], lost: sides.find((s) => s !== (winners as College[])[i])! }));
    const table = standings([...played, ...finals]);
    const top = champion(table);
    const mine = table.find((t) => t.code === college)!;
    const steps: Step[] = [
      ["Results added", `${finals.length} finals to ${played.length} earlier matches`],
      ["Events ranked", `${new Set(played.map((p) => p.event)).size}, for ${CODES.length} colleges`],
      ["Season", table.map((t) => `${t.code} ${t.points}`).join(", ")],
      ["Champion", top ?? "Nobody. Level on points and on events won"],
    ];
    const reveal: Reveal = { kind: "season", table: table.map(({ code, points }) => ({ code, points })) };
    if (top === college) return { ok: true, fare: byTry(tries), say: `${college} take it with ${mine.points}! I'm telling everyone.`, steps, reveal };
    return { ok: false, fare: 0, say: top ? `Then ${top} win it. There's another way.` : "Then nobody wins it outright. There's another way.", steps, reveal };
  },

  "san-bidet-cebu"({ approve }, day, tries) {
    const { reports } = jobsFor(day)["san-bidet-cebu"];
    need(Array.isArray(approve) && approve.length <= reports.length && new Set(approve).size === approve.length && approve.every((id) => isInt(id, 1, reports.length)), "approve must be a list of report numbers");
    const problem = (r: (typeof reports)[number]) => {
      const [lat, lon] = r.at;
      if (lat < 9.4 || lat > 11.4 || lon < 123.2 || lon > 124.5) return "outside Cebu";
      if (!r.bidet) return "no bidet";
      if (r.ratings.some((n) => !isInt(n, 1, 5))) return "a rating outside 1 to 5";
      if (r.nearest <= 20) return `${r.nearest} m from an approved pin`;
    };
    const right = reports.filter((r) => (approve as number[]).includes(r.id) === !problem(r)).length;
    const ok = right === reports.length;
    const steps: Step[] = [
      ["Checks per report", "Bounds, bidet, ratings, distance to approved pins (haversine)"],
      ["Decisions right", `${right} of ${reports.length}`],
      ...(ok ? reports.map((r): Step => [r.place, problem(r) ? `Rejected: ${problem(r)}` : "Approved"]) : []),
    ];
    return ok
      ? { ok, fare: byTry(tries), say: "Map's clean, wall's clean. Limpyo!", steps }
      : { ok, fare: 0, say: `${right} of 4 are right. Read them once more.`, steps };
  },
};

export const judge = (stop: PlayableId, answer: Record<string, unknown>, day: string, tries: number): Verdict =>
  JUDGES[stop](answer, day, tries);
