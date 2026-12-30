/**
 * The conductor's ticket: a whole shift in one signed string.
 *
 *   20261230.20-15-0-0-0-0.1-2-0-0-0-0.<signature>
 *   date     fares          tries       HMAC-SHA256, first 16 bytes
 *
 * There is no database. The visitor carries the state and the signature stops
 * them editing it. They can still go back to an older ticket of their own,
 * which is a fair trade for a game with nothing to store.
 */
import { createHmac, timingSafeEqual } from "node:crypto";
import { PLAYABLE, type PlayableId } from "@/lib/ride";

export type Shift = { day: string; fares: number[]; tries: number[] };
const N = PLAYABLE.length;
const SHAPE = new RegExp(`^(\\d{4})(\\d\\d)(\\d\\d)\\.(\\d{1,2}(?:-\\d{1,2}){${N - 1}})\\.(\\d{1,2}(?:-\\d{1,2}){${N - 1}})\\.([\\w-]{22})$`);

function sign(body: string) {
  // SHIFT_SECRET if it is set. Otherwise a key derived from the mail key, and
  // failing that one made up at build time, which lasts until the next deploy.
  const secret = process.env.SHIFT_SECRET || process.env.RESEND_API_KEY || process.env.SHIFT_BUILD_KEY;
  if (!secret) throw new Error("No key to sign shifts with");
  const key = createHmac("sha256", secret).update("12K shift ticket v1").digest();
  return createHmac("sha256", key).update(body).digest().subarray(0, 16);
}

export const newShift = (day: string): Shift => ({ day, fares: PLAYABLE.map(() => 0), tries: PLAYABLE.map(() => 0) });

export function write({ day, fares, tries }: Shift) {
  const body = `${day.replaceAll("-", "")}.${fares.join("-")}.${tries.join("-")}`;
  return `${body}.${sign(body).toString("base64url")}`;
}

/** The shift on a ticket, or undefined if it isn't one of ours. */
export function read(code: unknown): Shift | undefined {
  const m = typeof code === "string" && code.length < 90 ? SHAPE.exec(code) : null;
  if (!m) return undefined;
  const given = Buffer.from(m[6], "base64url");
  const real = sign(`${m[1]}${m[2]}${m[3]}.${m[4]}.${m[5]}`);
  if (given.length !== real.length || !timingSafeEqual(given, real)) return undefined;
  return { day: `${m[1]}-${m[2]}-${m[3]}`, fares: m[4].split("-").map(Number), tries: m[5].split("-").map(Number) };
}

/** One more try at a stop. The best fare counts. */
export function punch(shift: Shift, stop: PlayableId, fare: number): Shift {
  const at = PLAYABLE.indexOf(stop);
  return {
    ...shift,
    fares: shift.fares.map((f, i) => (i === at ? Math.max(f, fare) : f)),
    tries: shift.tries.map((t, i) => (i === at ? Math.min(99, t + 1) : t)),
  };
}
export const triesAt = (shift: Shift, stop: PlayableId) => shift.tries[PLAYABLE.indexOf(stop)];
