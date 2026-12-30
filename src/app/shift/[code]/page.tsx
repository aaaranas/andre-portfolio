import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { projects } from "@/lib/data/projects";
import { PLAYABLE } from "@/lib/ride";
import { longDay, today } from "@/lib/shift/day";
import { read } from "@/lib/shift/pass";
import { NAME } from "@/lib/site";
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
  const title = `₱${total} on the 12K, ${longDay(shift.day)}`;
  const description = `A day as the conductor on ${NAME}'s jeepney: six passengers, six jobs.`;
  return { title, description, robots: { index: false }, alternates: { canonical: "/" }, openGraph: { title, description, siteName: NAME }, twitter: { card: "summary_large_image", title, description } };
}

/** One finished (or half-finished) shift. The address is the record; this page only checks the signature and prints it. */
export default async function ShiftPage(props: Props) {
  const { shift, total } = await find(props);
  return (
    <div className="ride pp">
      <header className="map">
        <Link className="map-badge" href="/" aria-label={`${NAME}, home`}>12K</Link>
        <Link className="pp-home" href="/">{NAME}</Link>
      </header>
      <main className="pp-main skin-ticket sh">
        <h1 className="pb-name">₱{total}</h1>
        <p className="pp-tag">Fares collected on the 12K, {longDay(shift.day)}</p>
        <ol className="sh-rows">
          {PLAYABLE.map((id, i) => (
            <li key={id} className={shift.fares[i] ? "is-paid" : undefined}>
              <i aria-hidden="true">{i + 1}</i>
              <span>{projects.find((p) => p.id === id)?.name}</span>
              <span>{shift.tries[i] === 1 ? "1 try" : shift.tries[i] ? `${shift.tries[i]} tries` : "Skipped"}</span>
              <b>₱{shift.fares[i]}</b>
            </li>
          ))}
        </ol>
        <p>This ticket is real: the server signed it, and checked the signature again to show you this page. Change any number in the address and it won&apos;t open.</p>
        <Link className="btn is-big" href="/#pitik">{shift.day === today() ? "Work the same shift" : "Work today's shift"}</Link>
      </main>
    </div>
  );
}
