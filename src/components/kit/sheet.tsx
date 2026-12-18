"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { focus } from "./styles";

// A bottom sheet: slides up from the bottom on phones (pops in centred on wider screens) and
// slides back down when closed with its X button or Escape. The backdrop is dark; a tap on it only
// closes information-only sheets (`info`). Forms and decisions ignore it so nothing is lost by accident.
// Buttons inside a sheet (Cancel) use this so they slide the sheet away like the X does.
const SheetClose = createContext<() => void>(() => {});
export const useSheetClose = () => useContext(SheetClose);
export function SheetCancel({ label, disabled, className }: { label: string; disabled?: boolean; className: string }) {
  const dismiss = useSheetClose();
  return <button type="button" onClick={dismiss} disabled={disabled} className={className}>{label}</button>;
}

export function Sheet({ title, close, closeLabel, children, wide = false, info = false, busy = false }: { title: string; close: () => void; closeLabel: string; children: React.ReactNode; wide?: boolean; info?: boolean; busy?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [closing, setClosing] = useState(false);
  const finished = useRef(false);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>("input, button")?.focus();
    return () => prev?.focus();
  }, []);

  // Keep Tab inside the sheet: from the last control it wraps to the first, and the other way round.
  const trap = (e: React.KeyboardEvent) => {
    const items = Array.from(ref.current?.querySelectorAll<HTMLElement>("a[href], button:not(:disabled), input:not(:disabled), textarea:not(:disabled), [role=listbox], [tabindex]:not([tabindex='-1'])") ?? []).filter((el) => el.offsetParent !== null);
    if (items.length === 0) return;
    const first = items[0], last = items[items.length - 1];
    const active = document.activeElement;
    if (!ref.current?.contains(active)) { e.preventDefault(); first.focus(); }
    else if (e.shiftKey && active === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && active === last) { e.preventDefault(); first.focus(); }
  };

  const finish = () => { if (!finished.current) { finished.current = true; close(); } };
  const dismiss = () => {
    if (closing || busy) return;   // while saving, nothing closes the sheet
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return finish();
    setClosing(true);
  };
  // Safety net: if the animation event never arrives, still close.
  useEffect(() => {
    if (!closing) return;
    const id = setTimeout(finish, 400);
    return () => clearTimeout(id);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [closing]);

  return (
    <div className="kami-backdrop fixed inset-0 z-50 flex items-end justify-center bg-black/60 md:items-center md:p-6" onClick={info ? dismiss : undefined}
      data-closing={closing || undefined} onKeyDown={(e) => { if (e.key === "Escape") dismiss(); else if (e.key === "Tab") trap(e); }}>
      <div ref={ref} role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}
        data-closing={closing || undefined} onAnimationEnd={(e) => { if (closing && e.target === e.currentTarget) finish(); }}
        className={`kami-sheet flex max-h-[92dvh] w-full flex-col gap-4 overflow-y-auto rounded-t-[24px] bg-(--k-card) p-5 text-(--k-text) shadow-xl ${wide ? "md:max-w-[560px]" : "md:max-w-[480px]"} md:rounded-[24px]`}>
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-bold">{title}</h2>
          <button type="button" onClick={dismiss} aria-label={closeLabel} className={`flex h-11 w-11 items-center justify-center rounded-full text-(--k-muted) hover:bg-(--k-hover) ${focus}`}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
        <SheetClose.Provider value={dismiss}>{children}</SheetClose.Provider>
      </div>
    </div>
  );
}
