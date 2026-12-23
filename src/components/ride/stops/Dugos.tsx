"use client";
import { useRef, useState } from "react";
import { motion } from "motion/react";
import { useRide } from "../context";
import { honk } from "../honk";

/** PS/2 scan code set 1, make codes. */
const ROWS: [number, string][] = [[0x02, "1234567890-="], [0x10, "qwertyuiop[]"], [0x1e, "asdfghjkl;'`"], [0x2b, "\\zxcvbnm,./"]];
const SCAN: Record<string, number> = { Escape: 0x01, Backspace: 0x0e, Tab: 0x0f, Enter: 0x1c, Shift: 0x2a, " ": 0x39 };
for (const [start, keys] of ROWS) [...keys].forEach((k, i) => (SCAN[k] = start + i));

const SLOTS = 16;
const hex = (n: number) => "0x" + n.toString(16).toUpperCase().padStart(2, "0");
const MOTD = ["DugOS, 32-bit protected mode", "GDT loaded, IDT 256 entries, PIC at 32-47", "Type help and press Enter."];

function run(cmd: string): string[] {
  const [name, ...rest] = cmd.trim().toLowerCase().split(/\s+/);
  switch (name) {
    case "": return [];
    case "help": return ["help  idt  echo  honk  clear"];
    case "idt": return ["0-31   CPU exceptions", "32     IRQ0 timer", "33     IRQ1 keyboard (that's you)"];
    case "echo": return [rest.join(" ")];
    case "honk": honk(); return ["beep beep"];
    default: return [`${name}: unknown command`];
  }
}

export default function DugosDemo() {
  const [log, setLog] = useState<string[]>(MOTD);
  const [line, setLine] = useState("");
  const [ring, setRing] = useState<(number | null)[]>(() => Array(SLOTS).fill(null));
  const [head, setHead] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const { board } = useRide();

  /** What the interrupt handler does: read a byte, drop it in the ring, move the head. */
  const irq1 = (key: string) => {
    const code = SCAN[key.length === 1 ? key.toLowerCase() : key];
    if (code === undefined) return;
    setRing((r) => r.map((v, i) => (i === head ? code : v)));
    setHead((h) => (h + 1) % SLOTS);
    board("dugos");
  };
  const last = ring[(head + SLOTS - 1) % SLOTS];

  return (
    <div className="d-dugos">
      <div className="vga" onClick={() => input.current?.focus()}>
        {log.map((l, i) => <p key={i}>{l}</p>)}
        <label className="vga-line">
          <span>dug&gt;</span>
          <input
            ref={input} value={line} aria-label="DugOS prompt" maxLength={34}
            autoComplete="off" autoCapitalize="none" spellCheck={false}
            onKeyDown={(e) => {
              if (e.metaKey || e.ctrlKey || e.altKey) return;
              irq1(e.key);
              if (e.key !== "Enter") return;
              const said = run(line);
              setLog((l) => (line.trim().toLowerCase() === "clear" ? [] : [...l, `dug> ${line}`, ...said].slice(-8)));
              setLine("");
            }}
            onChange={(e) => setLine(e.target.value)}
          />
        </label>
      </div>
      <div className="ring" aria-hidden="true">
        {ring.map((v, i) => (
          <motion.span
            key={i} className={i === head ? "is-head" : ""}
            initial={false} animate={{ backgroundColor: v === null ? "#17171c" : "#0000aa", y: i === (head + SLOTS - 1) % SLOTS && v !== null ? [-9, 0] : 0 }}
            transition={{ duration: 0.18 }}
          >
            {v === null ? "" : hex(v).slice(2)}
          </motion.span>
        ))}
      </div>
      <p className="demo-note">
        {last === null
          ? "Type in the terminal. Each key lands in the ring buffer as the scan code a PS/2 keyboard would send."
          : `Scan code ${hex(last)} on IRQ1, vector 33, slot ${(head + SLOTS - 1) % SLOTS}.`}
      </p>
      <a className="btn" href="/os#shell">Open the full shell in AMA-OS</a>
    </div>
  );
}
