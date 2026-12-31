"use client";
import { useEffect, useRef } from "react";

/** A panel over the ride. Its contents are always in the page, so search engines and screen readers can find them. */
export function Sheet({ open, onClose, title, kind = "", children }: {
  open: boolean;
  onClose: () => void;
  title: string;
  kind?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);
  return (
    <dialog ref={ref} className={`sheet ${kind}`} aria-label={title} onClose={onClose}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="sheet-in">
        <header><h2>{title}</h2><button onClick={onClose}>Close</button></header>
        {children}
      </div>
    </dialog>
  );
}
