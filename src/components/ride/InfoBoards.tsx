"use client";
import { useState } from "react";
import { motion } from "motion/react";
import { analyticsRows, automationRows, papers, roles, schools } from "@/lib/boards";
import { skills } from "@/lib/data/skills";
import { personal } from "@/lib/data/personal";
import { PLAYABLE } from "@/lib/ride";
import { Board } from "./Board";
import { IN_FILE } from "@/lib/in-file";
import { Faces } from "./Faces";
import { useRide } from "./context";

export function SideStreets() {
  return (
    <Board id="side-streets" skin="side" label="Data and automation work">
      <h2 className="ib-title">Down the side streets: data and automation</h2>
      <div className="side">
        <ul className="side-data">
          {analyticsRows.map((a) => (
            <li key={a.id}>
              <h3>{a.name}</h3>
              <p>{a.lede}</p>
              <dl>{a.metrics.map((m) => <div key={m.label}><dt>{m.label}</dt><dd>{m.value}</dd></div>)}</dl>
            </li>
          ))}
        </ul>
        <ul className="side-auto">
          {automationRows.map((a) => (
            <li key={a.id}>
              <h3>{a.name}</h3>
              <p>{a.tagline}</p>
              <ol className="nodes">
                {a.nodes.map((n, i) => (
                  <motion.li key={n} initial={{ scale: 0.6 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.15 + i * 0.12, type: "spring", stiffness: 380, damping: 13 }}>{n}</motion.li>
                ))}
              </ol>
            </li>
          ))}
        </ul>
      </div>
    </Board>
  );
}

export function TripLog() {
  const [at, setAt] = useState(() => Math.max(0, roles.findIndex((r) => r.current)));
  const r = roles[at];
  return (
    <Board id="experience" skin="log" label="Experience">
      <h2 className="ib-title">Trip log</h2>
      <div className="log">
        <ul className="log-list">
          {roles.map((x, i) => (
            <li key={x.key}>
              <button aria-pressed={i === at} onClick={() => setAt(i)}>
                {i === at && <motion.i layoutId="log-here" className="log-here" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                <span className="log-when">{x.period.replace(" · ", " to ")}</span>
                <strong>{x.company}</strong>
                <span>{x.role}, {x.type.toLowerCase()}</span>
                {x.current && <em>On the road</em>}
              </button>
            </li>
          ))}
        </ul>
        <motion.div key={r.key} className="log-detail" initial={{ x: 36, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 320, damping: 30 }}>
          <h3>{r.role}</h3>
          <p className="log-where">{r.company}, {r.location.replace(" · ", ", ")}</p>
          <ul>{r.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
        </motion.div>
      </div>
    </Board>
  );
}

export function Papers() {
  return (
    <Board id="papers" skin="papers" label="Education, certifications and tools">
      <h2 className="ib-title">Papers, in case we get flagged down</h2>
      <div className="papers">
        <div>
          <h3>School</h3>
          <ul className="school">
            {schools.map((s) => <li key={s.degree}><strong>{s.degree}</strong><span>{s.school}</span><span>{s.period}</span></li>)}
          </ul>
        </div>
        <div>
          <h3>Certificates</h3>
          <ul className="certs">
            {papers.map((c, i) => (
              <motion.li key={c.id} style={{ rotate: [-1.4, 1, -0.7, 1.6, -1][i % 5] }} whileHover={{ rotate: 0, y: -5 }} transition={{ type: "spring", stiffness: 400, damping: 16 }}>
                {c.href
                  ? <a href={c.href} target="_blank" rel="noopener noreferrer"><strong>{c.title}</strong><span>{c.issuer}, {c.date}. Verify</span></a>
                  : <div><strong>{c.title}</strong><span>{c.issuer}, {c.date}</span></div>}
              </motion.li>
            ))}
          </ul>
        </div>
        <dl className="tools">
          {Object.entries(skills).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v.join(", ")}</dd></div>)}
        </dl>
      </div>
    </Board>
  );
}

type Status = "idle" | "sending" | "sent";

export function Terminus() {
  const { aboard, fares, shift } = useRide();
  const [copied, setCopied] = useState(false);
  const ticket = shift.log.pass && fares > 0 ? `/shift/${shift.log.pass}` : undefined;
  const copy = async () => {
    try { await navigator.clipboard.writeText(location.origin + ticket); setCopied(true); } catch { /* the link itself is right there */ }
  };
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (IN_FILE) {
      const body = `${form.message}\n\n${form.name}\n${form.email}`;
      location.href = `mailto:${personal.email}?subject=${encodeURIComponent(`Hello from ${form.name}`)}&body=${encodeURIComponent(body)}`;
      return;
    }
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error();
      setStatus("sent");
    } catch {
      setStatus("idle");
      setError(`Your message wasn't sent. Try again, or email ${personal.email}.`);
    }
  };
  const left = PLAYABLE.length - aboard.length;

  return (
    <Board id="contact" skin="ticket" label="Contact">
      <div className="ticket">
        <div className="ticket-main">
          <h2 className="ib-title">Lugar lang!</h2>
          <p className="ticket-sub">That&apos;s how you ask a Cebu jeepney to stop. Last stop, so say hello.</p>
          {status === "sent" ? (
            <motion.p className="ticket-sent" role="status" initial={{ scale: 1.6, rotate: -14 }} animate={{ scale: 1, rotate: -4 }} transition={{ type: "spring", stiffness: 380, damping: 15 }}>
              Message sent. Salamat, {form.name}!
            </motion.p>
          ) : (
            <form onSubmit={send}>
              <label>Your name<input required autoComplete="name" value={form.name} onChange={set("name")} /></label>
              <label>Your email<input required type="email" autoComplete="email" value={form.email} onChange={set("email")} /></label>
              <label className="is-wide">Message<textarea required rows={4} value={form.message} onChange={set("message")} /></label>
              {error && <p className="ticket-err" role="alert">{error}</p>}
              <button className="btn is-solid" disabled={status === "sending"}>{IN_FILE ? "Write it in my email app" : status === "sending" ? "Sending" : "Send message"}</button>
            </form>
          )}
          {IN_FILE && <Faces />}
        </div>
        <aside className="ticket-stub">
          <p className="stub-route">12K</p>
          <p className="stub-count">{left === 0 ? "Full jeep. Everyone got on!" : `${aboard.length} of ${PLAYABLE.length} passengers aboard`}</p>
          {ticket && (
            <div className="stub-shift">
              <p>Today&apos;s fares: <strong>₱{fares} of ₱{PLAYABLE.length * 20}</strong></p>
              <a href={ticket}>Your shift ticket</a>
              <button className="btn" onClick={copy}>{copied ? "Link copied" : "Copy its link"}</button>
            </div>
          )}
          <p>{personal.availability.note}</p>
          <ul>
            <li><a href={`mailto:${personal.email}`}>{personal.email}</a></li>
            <li><a href={personal.githubUrl} target="_blank" rel="noopener noreferrer">{personal.github}</a></li>
            {!IN_FILE && <li><a href="/resume.pdf" target="_blank" rel="noopener noreferrer">Résumé (PDF)</a></li>}
          </ul>
        </aside>
      </div>
    </Board>
  );
}
