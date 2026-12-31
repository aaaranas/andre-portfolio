import Link from "next/link";
import { Place } from "@/components/ride/Place";
import { NAME } from "@/lib/site";
import "@/components/ride/ride.css";
import "@/app/projects/[id]/project.css";

export default function NotOurs() {
  return (
    <div className="ride pp">
      <header className="route"><Link href="/">{NAME}</Link></header>
      <Place stop="contact" face={(style) => <div className="pp-sum" style={style} aria-hidden="true">404</div>} />
      <main>
        <h1>This link doesn&apos;t check out</h1>
        <p className="pp-tag">Its signature doesn&apos;t match its numbers. It may be cut short, edited, or too old to check.</p>
        <Link className="go" href="/#pitik">Do today&apos;s jobs</Link>
      </main>
    </div>
  );
}
