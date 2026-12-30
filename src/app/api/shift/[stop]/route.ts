import { PLAYABLE, type PlayableId } from "@/lib/ride";
import { today } from "@/lib/shift/day";
import { BadAnswer, judge } from "@/lib/shift/judge";
import { newShift, punch, read, triesAt, write } from "@/lib/shift/pass";

const MAX_BYTES = 4096;
const refuse = (status: number, error: string) => Response.json({ error }, { status });

/** Hand in one job: { day, answer, pass? } in, a verdict and a freshly punched pass out. */
export async function POST(req: Request, { params }: { params: Promise<{ stop: string }> }) {
  const began = performance.now();
  const stop = (await params).stop as PlayableId;
  if (!PLAYABLE.includes(stop)) return refuse(404, "No such stop.");

  const text = await req.text();
  if (text.length > MAX_BYTES) return refuse(413, "That's more than any answer needs.");
  let body: { day?: unknown; answer?: unknown; pass?: unknown } | null;
  try { body = JSON.parse(text); } catch { return refuse(400, "That isn't JSON."); }
  if (!body || typeof body !== "object" || !body.answer || typeof body.answer !== "object") return refuse(400, "Send { day, answer }.");

  // Yesterday still counts, for anyone who was playing at midnight.
  const day = body.day;
  if (day !== today() && day !== today(new Date(Date.now() - 864e5))) return refuse(409, "That shift is over. Load today's jobs.");

  // A pass from another day, or one that was tampered with, starts a new shift.
  const held = read(body.pass);
  const shift = held?.day === day ? held : newShift(day as string);

  try {
    const verdict = judge(stop, body.answer as Record<string, unknown>, day as string, triesAt(shift, stop) + 1);
    const after = punch(shift, stop, verdict.fare);
    return Response.json({ ...verdict, fares: after.fares, tries: after.tries, pass: write(after), ms: Math.round((performance.now() - began) * 10) / 10 });
  } catch (e) {
    if (e instanceof BadAnswer) return refuse(400, e.message);
    console.error("Shift route error:", e);
    return refuse(500, "The server couldn't judge that.");
  }
}
