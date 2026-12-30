import { today } from "@/lib/shift/day";
import { jobsFor } from "@/lib/shift/jobs";

export const dynamic = "force-dynamic";

/** Today's six jobs. The same for everybody, so the edge may keep them for five minutes. */
export function GET() {
  return Response.json(jobsFor(today()), { headers: { "Cache-Control": "public, max-age=0, s-maxage=300" } });
}
