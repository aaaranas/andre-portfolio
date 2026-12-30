import Link from "next/link";
import "@/components/ride/ride.css";
import "@/app/projects/[id]/project.css";

export default function FakeTicket() {
  return (
    <div className="ride pp">
      <header className="map"><Link className="map-badge" href="/" aria-label="Home">12K</Link></header>
      <main className="pp-main skin-ticket sh">
        <h1 className="pb-name">Fake ticket!</h1>
        <p className="pp-tag">The signature on this one doesn&apos;t match its numbers. The link may be cut short or edited, or too old to check.</p>
        <Link className="btn is-big" href="/#pitik">Earn a real one</Link>
      </main>
    </div>
  );
}
