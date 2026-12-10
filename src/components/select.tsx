"use client";

import { useEffect, useId, useRef, useState } from "react";

export type SelectOption = { value: string; label: string };

const focusRing = "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#00A8FF]";

// KAMI's own dropdown. Used instead of the browser's <select> so it looks the same on every
// phone and computer and follows light/dark. Works with mouse, touch and keyboard
// (arrows, Home/End, Enter, Escape, or type a letter to jump).
export function Select({
  value, onChange, options, ariaLabel, id, size = "md", disabled = false, className = "",
}: {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  ariaLabel?: string;
  id?: string;
  size?: "md" | "sm";
  disabled?: boolean;
  className?: string;
}) {
  const auto = useId();
  const listId = `${id ?? auto}-list`;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const wrap = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const current = options.find((o) => o.value === value) ?? options[0];

  // Close when you tap elsewhere.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  // Keep the highlighted option in view and focus the list when it opens.
  useEffect(() => {
    if (!open) return;
    list.current?.focus();
    list.current?.querySelector<HTMLElement>(`[data-i="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  function show() {
    if (disabled) return;
    setActive(Math.max(0, options.findIndex((o) => o.value === value)));
    setOpen(true);
  }
  function pick(i: number) {
    const o = options[i];
    if (o && o.value !== value) onChange(o.value);
    setOpen(false);
    btn.current?.focus();
  }
  function onListKey(e: React.KeyboardEvent) {
    const last = options.length - 1;
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(last, a + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
    else if (e.key === "Home") { e.preventDefault(); setActive(0); }
    else if (e.key === "End") { e.preventDefault(); setActive(last); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(active); }
    else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); setOpen(false); btn.current?.focus(); }
    else if (e.key === "Tab") setOpen(false);
    else if (e.key.length === 1) {
      const k = e.key.toLowerCase();
      const from = options.findIndex((o, i) => i > active && o.label.toLowerCase().startsWith(k));
      const at = from >= 0 ? from : options.findIndex((o) => o.label.toLowerCase().startsWith(k));
      if (at >= 0) setActive(at);
    }
  }

  const sm = size === "sm";
  return (
    <div ref={wrap} className={`relative ${className}`}>
      <button
        ref={btn} id={id} type="button" disabled={disabled}
        aria-haspopup="listbox" aria-expanded={open} aria-controls={open ? listId : undefined} aria-label={ariaLabel}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={(e) => { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); show(); } }}
        className={`flex w-full items-center gap-2 border border-(--k-field) bg-(--k-card) text-left text-(--k-text) disabled:cursor-not-allowed disabled:opacity-60 ${sm ? "h-11 rounded-[10px] px-2.5 text-sm font-semibold" : "h-12 rounded-xl px-3.5 text-base font-normal"} ${focusRing}`}
      >
        <span className="min-w-0 flex-1 truncate">{current?.label ?? ""}</span>
        <svg width={sm ? 16 : 18} height={sm ? 16 : 18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
          className={`shrink-0 text-(--k-muted) transition-transform duration-150 motion-reduce:transition-none ${open ? "rotate-180" : ""}`}><path d="M6 9l6 6 6-6" /></svg>
      </button>
      {open && (
        <ul
          ref={list} id={listId} role="listbox" tabIndex={-1} aria-label={ariaLabel}
          aria-activedescendant={`${listId}-${active}`} onKeyDown={onListKey}
          className="kami-drop origin-top absolute left-0 right-0 top-[calc(100%+6px)] z-40 flex max-h-64 min-w-[160px] flex-col gap-0.5 overflow-y-auto rounded-[14px] border border-(--k-line) bg-(--k-card) p-1.5 shadow-[0_8px_24px_rgba(15,42,68,0.16)] outline-none"
        >
          {options.map((o, i) => {
            const selected = o.value === value;
            return (
              <li
                key={o.value} id={`${listId}-${i}`} data-i={i} role="option" aria-selected={selected}
                onMouseEnter={() => setActive(i)}
                // preventDefault: inside a <label>, a click would otherwise reopen the list.
                onClick={(e) => { e.preventDefault(); pick(i); }}
                className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-3 text-[15px] text-(--k-text) ${i === active ? "bg-(--k-hover)" : ""} ${selected ? "font-semibold" : "font-normal"}`}
              >
                <span className="flex-1">{o.label}</span>
                {selected && (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0 text-(--k-link)"><path d="M20 6L9 17l-5-5" /></svg>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
