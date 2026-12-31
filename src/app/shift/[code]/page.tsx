import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { projects } from "@/lib/data/projects";
import { PLAYABLE } from "@/lib/ride";
import { longDay, today } from "@/lib/shift/day";
import { read } from "@/lib/shift/pass";
import { NAME } from "@/lib/site";
import { Place } from "@/components/ride/Place";
import "@/components/ride/ride.css";
import "@/app/projects/[id]/project.css";

type Props = { params: Promise<{ code: string }> };

const find = async ({ params }: Props) => {
  const shift = read((await params).code);
  if (!shift) notFound();
  return { shift, total: shift.fares.reduce((a, b) => a + b, 0) };
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { shift, total } = await find(props);
  const title = `₱${total} in fares, ${longDay(shift.day)}`;
  const description = `One day of jobs on ${NAME}'s road: six apps, six problems, checked by a server.`;
  return { title, description, robots: { index: false }, alternates: { canonical: "/" }, openGraph: { title, description, siteName: NAME }, twitter: { card: "summary_large_image", title, description } };
}

/** One finished (or half-finished) shift. The address is the record; this page only checks the signature and shows it. */
export default async function ShiftPage(props: Props) {
  const { shift, total } = await find(props);
  return (
    <div className="ride pp">
      <header className="route"><Link href="/">{NAME}</Link></header>
      <Place stop="contact" face={(style) => <div className="pp-sum" style={style} aria-hidden="true">₱{total}</div>} />
      <main>
        <h1>{longDay(shift.day)}</h1>
        <p className="pp-tag">₱{total} of ₱{PLAYABLE.length * 20} earned, from {shift.fares.filter(Boolean).length} of {PLAYABLE.length} jobs.</p>
        <ol className="sh-rows">
          {PLAYABLE.map((id, i) => (
            <li key={id}>
              <span>{projects.find((p) => p.id === id)?.name}</span>
              <span>{shift.tries[i] === 1 ? "1 try" : shift.tries[i] ? `${shift.tries[i]} tries` : "Not tried"}</span>
              <b>₱{shift.fares[i]}</b>
            </li>
          ))}
        </ol>
        <p>The server signed these numbers, and checked its signature again to show you this page. Change one in the address and it won&apos;t open.</p>
        <Link className="go" href="/#pitik">{shift.day === today() ? "Do the same jobs" : "Do today's jobs"}</Link>
      </main>
    </div>
  );
}
