"use client";
/** Everything that has happened on this visitor's shift, kept across reloads until the day is over. */
import { useCallback, useEffect, useRef, useState } from "react";
import { IN_FILE } from "@/lib/in-file";
import { PLAYABLE, type PlayableId } from "@/lib/ride";
import { today } from "@/lib/shift/day";
import { handIn, todaysJobs, type Log, type Receipt } from "@/lib/shift/dispatch";
import type { Jobs } from "@/lib/shift/jobs";

const KEY = "12k-shift";
const EMPTY: Log = { fares: PLAYABLE.map(() => 0), tries: PLAYABLE.map(() => 0) };

export function useShift(dealt: Jobs) {
  const [jobs, setJobs] = useState(dealt);
  const [log, setLog] = useState<Log>(EMPTY);
  const [receipts, setReceipts] = useState<Partial<Record<PlayableId, Receipt>>>({});
  const [errors, setErrors] = useState<Partial<Record<PlayableId, string>>>({});
  const [busy, setBusy] = useState<PlayableId>();
  /** True from the moment the sixth passenger gets on, not after a reload. */
  const [party, setParty] = useState(false);
  const now = useRef(log);

  const deal = useCallback((j: Jobs) => {
    now.current = EMPTY;
    setJobs(j); setLog(EMPTY); setReceipts({}); setErrors({}); setParty(false);
  }, []);

  useEffect(() => {
    let live = true;
    void (async () => {
      // The page may have been built yesterday.
      const j = dealt.day === today() || IN_FILE ? dealt : await todaysJobs().catch(() => dealt);
      if (!live) return;
      if (j !== dealt) deal(j);
      try {
        const kept = JSON.parse(localStorage.getItem(KEY) ?? "null");
        if (kept?.day === j.day && kept.log?.fares?.length === PLAYABLE.length) { now.current = kept.log; setLog(kept.log); }
      } catch { /* storage is blocked or holds something else: start fresh */ }
    })();
    return () => { live = false; };
  }, [dealt, deal]);

  const submit = useCallback(async (stop: PlayableId, answer: object) => {
    setBusy(stop);
    setErrors((e) => ({ ...e, [stop]: undefined }));
    try {
      const before = now.current;
      const receipt = await handIn(stop, jobs.day, answer, before);
      const { fares, tries, pass } = receipt;
      now.current = { fares, tries, pass };
      setLog(now.current);
      setReceipts((r) => ({ ...r, [stop]: receipt }));
      if (fares.every(Boolean) && !before.fares.every(Boolean)) setParty(true);
      try { localStorage.setItem(KEY, JSON.stringify({ day: jobs.day, log: now.current })); } catch { /* not kept, still playable */ }
    } catch (e) {
      const stale = e instanceof Error && e.message === "stale";
      const fresh = stale ? await todaysJobs().catch(() => undefined) : undefined;
      if (fresh) deal(fresh);
      setErrors((x) => ({ ...x, [stop]: fresh ? "A new day started, so here are today's jobs." : "The server didn't answer. Your work is still here, so try again." }));
    } finally {
      setBusy(undefined);
    }
  }, [jobs, deal]);

  return { jobs, log, receipts, errors, busy, party, submit };
}
