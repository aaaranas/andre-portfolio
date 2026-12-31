"use client";
/** The four stops after the projects: data work, experience, papers and contact. */
import { useState } from "react";
import { analyticsRows, automationRows, papers, roles, schools } from "@/lib/boards";
import { personal } from "@/lib/data/personal";
import { skills } from "@/lib/data/skills";
import { IN_FILE, self } from "@/lib/in-file";
import { PLAYABLE } from "@/lib/ride";
import type { Shift } from "./jobs";

const plain = (s: string) => s.replace(" · ", " to ");
const place = (s: string) => s.replace(" · ", ", ");

/* ── data and automation ── */
const WORK = [...analyticsRows, ...automationRows];

export function DataBoard({ at, onPick }: { at: number; onPick: (i: number) => void }) {
  return (
    <div className="g-data">
      <div>
        <h3>Data</h3>
        {analyticsRows.map((a, i) => (
          <button key={a.id} aria-pressed={at === i} onClick={() => onPick(i)}>
            <b>{a.metrics[2].value}</b><span>{a.name}</span>
          </button>
        ))}
      </div>
      <div>
        <h3>Automation</h3>
        {automationRows.map((a, i) => (
          <button key={a.id} aria-pressed={at === i + analyticsRows.length} onClick={() => onPick(i + analyticsRows.length)}>
            <span>{a.name}</span><em>{a.nodes.map((n) => <u key={n}>{n}</u>)}</em>
          </button>
        ))}
      </div>
    </div>
  );
}

export function DataWords({ at }: { at: number }) {
  const w = WORK[at];
  return (
    <>
      <div><h3>{w.name}</h3><p>{"lede" in w ? w.lede : `${w.tagline}.`}</p></div>
      <div>
        {"metrics" in w
          ? <dl className="facts">{w.metrics.map((m) => <div key={m.label}><dt>{m.label}</dt><dd>{m.value}</dd></div>)}</dl>
          : <p>Built in n8n: {w.nodes.join(", then ")}.</p>}
      </div>
    </>
  );
}

export const DataSheet = () => (
  <div className="read">
    {analyticsRows.map((a) => (
      <section key={a.id}>
        <h3>{a.name}</h3><p>{a.summary}</p>
        <dl className="facts">{a.metrics.map((m) => <div key={m.label}><dt>{m.label}</dt><dd>{m.value}</dd></div>)}</dl>
      </section>
    ))}
    {automationRows.map((a) => (
      <section key={a.id}><h3>{a.name}</h3><p>{a.description}</p><p><b>In n8n:</b> {a.nodes.join(", then ")}.</p></section>
    ))}
  </div>
);

/* ── experience ── */
export const CURRENT = Math.max(0, roles.findIndex((r) => r.current));

export function RolesBoard({ at, onPick }: { at: number; onPick: (i: number) => void }) {
  return (
    <div className="g-roles">
      {roles.map((r, i) => (
        <button key={r.key} aria-pressed={at === i} onClick={() => onPick(i)}>
          <span>{plain(r.period)}</span><b>{r.company}</b><span>{r.role}</span>
        </button>
      ))}
    </div>
  );
}

export function RoleWords({ at }: { at: number }) {
  const r = roles[at];
  return (
    <div className="span">
      <h3>{r.role}, {r.company}</h3>
      <p className="fine">{r.type}, {place(r.location)}</p>
      <ul>{r.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
    </div>
  );
}

export const RolesSheet = () => (
  <div className="read">
    {roles.map((r) => (
      <section key={r.key}>
        <h3>{r.role}, {r.company}</h3>
        <p className="fine">{plain(r.period)}. {r.type}, {place(r.location)}</p>
        <ul>{r.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
      </section>
    ))}
  </div>
);

/* ── papers ── */
export function PapersBoard() {
  return (
    <ul className="g-papers">
      {papers.map((c) => {
        const face = (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element -- small, and lazy because it is a long way down the road */}
            {c.image && !IN_FILE && <img src={c.image} alt="" loading="lazy" />}
            <b>{c.title}</b><span>{c.issuer}, {c.date}</span>
          </>
        );
        return <li key={c.id}>{c.href ? <a href={c.href} target="_blank" rel="noopener noreferrer">{face}</a> : <div>{face}</div>}</li>;
      })}
    </ul>
  );
}

const Schools = () => (
  <ul className="schools">{schools.map((s) => <li key={s.degree}><b>{s.degree}</b> {s.school}. {plain(s.period.replace("4th Year · ", "Fourth year. "))}</li>)}</ul>
);

export const PapersWords = () => <div><Schools /></div>;

export const PapersSheet = () => (
  <div className="read">
    <section><h3>School</h3><Schools /></section>
    <section>
      <h3>Certificates</h3>
      <ul>{papers.map((c) => <li key={c.id}><b>{c.title}</b>, {c.issuer}, {c.date}. {c.href && <a href={c.href} target="_blank" rel="noopener noreferrer">Verify</a>}</li>)}</ul>
    </section>
    <section>
      <h3>Tools</h3>
      <dl className="tools">{Object.entries(skills).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v.join(", ")}</dd></div>)}</dl>
    </section>
  </div>
);

/* ── contact ── */
export function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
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

  if (status === "sent") return <div className="g-form is-sent"><p role="status">Message sent. Thank you, {form.name}.</p></div>;
  return (
    <form className="g-form" onSubmit={send}>
      <label>Your name<input required autoComplete="name" value={form.name} onChange={set("name")} /></label>
      <label>Your email<input required type="email" autoComplete="email" value={form.email} onChange={set("email")} /></label>
      <label>Message<textarea required value={form.message} onChange={set("message")} /></label>
      <div>
        <button className="go" disabled={status === "sending"}>{IN_FILE ? "Write it in my email app" : status === "sending" ? "Sending" : "Send message"}</button>
        {error && <p role="alert">{error}</p>}
      </div>
    </form>
  );
}

export function ContactWords() {
  return (
    <div>
      <p>Not looking for internships right now. I&apos;m finishing the degree and taking freelance work, and I&apos;m happy to talk about contract builds.</p>
      <p>
        <a href={`mailto:${personal.email}`}>{personal.email}</a><br />
        <a href={personal.githubUrl} target="_blank" rel="noopener noreferrer">{personal.github}</a>
      </p>
    </div>
  );
}

export function Fares({ shift }: { shift: Shift }) {
  const [copied, setCopied] = useState(false);
  const { fares, pass } = shift.log;
  const total = fares.reduce((a, b) => a + b, 0);
  const paid = fares.filter(Boolean).length;
  const ticket = pass && total > 0 ? `/shift/${pass}` : undefined;
  const copy = async () => {
    try { await navigator.clipboard.writeText(location.origin + ticket); setCopied(true); } catch { /* the link itself is right there */ }
  };
  return (
    <>
      <p><b className="fare">₱{total}</b> {paid === PLAYABLE.length ? "All six jobs done." : `from ${paid} of ${PLAYABLE.length} jobs today. New ones tomorrow.`}</p>
      {ticket && <p className="row"><a href={ticket}>See your day</a> <button className="link" onClick={copy}>{copied ? "Link copied" : "Copy its link"}</button></p>}
    </>
  );
}

/** Only in the one-file build: the page explains, and hands out, its other forms. */
export function Faces() {
  // Rendered in the browser only, so reading the address during render is safe.
  const [me] = useState(self);
  const base = decodeURIComponent(me.split("/").pop() ?? "").replace(/\.[^.]*$/, "") || "andre";
  // Browsers ignore download names on file://, so there the visitor has to rename it.
  const online = me.startsWith("http");
  return (
    <div className="read">
      {/* eslint-disable-next-line @next/next/no-img-element -- the page is its own picture */}
      <img src={me} alt="The start of the ride" />
      <p>{online ? "Save this same file under another ending:" : "Rename this file to end in:"}</p>
      <ul>
        {[["jpg", "a photo"], ["pdf", "the résumé"], ["docx", "the résumé for Word"], ["zip", "the source"]].map(([ext, what]) => (
          <li key={ext}>{online ? <a href={me} download={`${base}.${ext}`}>.{ext}</a> : <b>.{ext}</b>}, {what}</li>
        ))}
      </ul>
      <p>Or run <code>python3 {base}.jpg</code></p>
    </div>
  );
}
