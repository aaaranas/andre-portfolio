/** npm test. Deals every day of a year and plays each job, right and wrong. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { FRAME, LINKS } from "./data";
import { today } from "./day";
import { jobsFor } from "./jobs";
import { BadAnswer, FULL_FARE, judge } from "./judge";
import { newShift, punch, read, write } from "./pass";
import { bestSemesters, bestWeights, dijkstra } from "./solve";

const DAYS = Array.from({ length: 366 }, (_, i) => new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10));

test("the day turns over at midnight in Cebu", () => {
  assert.equal(today(new Date("2026-12-30T15:59:00Z")), "2026-12-30");
  assert.equal(today(new Date("2026-12-30T16:00:00Z")), "2026-12-31");
});

test("the same day always deals the same jobs", () => {
  const first = JSON.stringify(jobsFor(DAYS[0]));
  for (const d of DAYS.slice(1, 12)) jobsFor(d); // pushes the first day out of the cache
  assert.equal(JSON.stringify(jobsFor(DAYS[0])), first);
});

test("the days are different from each other", () => {
  const varied = (pick: (d: string) => unknown) => new Set(DAYS.map((d) => JSON.stringify(pick(d)))).size;
  assert.ok(varied((d) => jobsFor(d).pitik) === 4);
  assert.ok(varied((d) => jobsFor(d)["frag-avenue"]) >= 2);
  assert.ok(varied((d) => jobsFor(d)["komyut-ta-bai"]) > 15);
  assert.ok(varied((d) => jobsFor(d).irregskolar) > 5);
  assert.ok(varied((d) => jobsFor(d).iskoarena) > 15);
  assert.ok(varied((d) => jobsFor(d)["san-bidet-cebu"]) > 100);
});

test("every job of every day can earn the full fare", () => {
  for (const day of DAYS) {
    const j = jobsFor(day);
    const full = (v: ReturnType<typeof judge>, what: string) => assert.deepEqual([v.ok, v.fare], [true, FULL_FARE], `${what} on ${day}`);
    full(judge("pitik", { look: j.pitik.look, offset: 0 }, day, 1), "pitik");
    full(judge("frag-avenue", { weights: bestWeights(j["frag-avenue"].bottle).weights }, day, 1), "frag");
    const k = j["komyut-ta-bai"];
    const route = dijkstra(k.from, k.to, LINKS.filter(([a, b]) => !(k.closed.includes(a) && k.closed.includes(b))));
    full(judge("komyut-ta-bai", { path: [k.from, ...route.legs.map((l) => l.to)] }, day, 1), "komyut");
    const i = j.irregskolar;
    full(judge("irregskolar", { semesters: bestSemesters(i.passed, i.load, i.late).plan }, day, 1), "irreg");
    const finals = j.iskoarena.today;
    const tries = Array.from({ length: 16 }, (_, bits) => judge("iskoarena", { winners: finals.map((f, n) => f.sides[(bits >> n) & 1]) }, day, 1));
    assert.ok(tries.some((v) => v.ok && v.fare === FULL_FARE) && tries.filter((v) => v.ok).length <= 5, `isko on ${day}`);
    const picks = Array.from({ length: 16 }, (_, bits) => judge("san-bidet-cebu", { approve: [1, 2, 3, 4].filter((n) => (bits >> (n - 1)) & 1) }, day, 1));
    assert.equal(picks.filter((v) => v.ok).length, 1, `bidet on ${day}`);
  }
});

test("wrong but well-formed answers fail or earn less", () => {
  const day = DAYS[0], j = jobsFor(day);
  assert.equal(judge("pitik", { look: j.pitik.look, offset: FRAME }, day, 1).ok, false);
  assert.equal(judge("pitik", { look: 0, offset: 0 }, day, 1).ok, false);
  assert.equal(judge("frag-avenue", { weights: [3, 2, 2, 2, 2] }, day, 1).ok, false);
});

test("malformed answers are refused", () => {
  const day = DAYS[0];
  const { from } = jobsFor(day)["komyut-ta-bai"];
  const bad = (stop: Parameters<typeof judge>[0], answer: Record<string, unknown>) => assert.throws(() => judge(stop, answer, day, 1), BadAnswer);
  bad("pitik", {}); bad("pitik", { look: 1, offset: NaN }); bad("pitik", { look: 9, offset: 0 });
  bad("frag-avenue", { weights: [5, 5, 5, 5] }); bad("frag-avenue", { weights: [0, 1, 1, 1, 6] });
  bad("komyut-ta-bai", { path: [from, "Manila"] }); bad("komyut-ta-bai", { path: "x" });
  bad("irregskolar", { semesters: [["Thesis"]] }); bad("irregskolar", { semesters: [["Nope"]] }); bad("irregskolar", { semesters: [[]] });
  bad("iskoarena", { winners: ["COS"] }); bad("san-bidet-cebu", { approve: [1, 1] }); bad("san-bidet-cebu", { approve: [7] });
});

test("a ticket survives the round trip and nothing else does", () => {
  process.env.SHIFT_SECRET = "test";
  const shift = punch(punch(newShift(DAYS[0]), "pitik", 12), "pitik", 7);
  assert.deepEqual([shift.fares[0], shift.tries[0]], [12, 2]);
  const code = write(shift);
  assert.deepEqual(read(code), shift);
  assert.equal(read(code.replace(".12-", ".20-")), undefined);
  assert.equal(read(code.slice(0, -1)), undefined);
  for (const junk of [undefined, "", 7, "x".repeat(500), {}]) assert.equal(read(junk), undefined);
  process.env.SHIFT_SECRET = "another";
  assert.equal(read(code), undefined);
});
