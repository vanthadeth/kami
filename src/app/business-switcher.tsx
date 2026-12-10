"use client";

import { usePathname } from "next/navigation";
import { PendingLink } from "@/components/pending-link";
import { useEffect, useRef, useState } from "react";
import { initials } from "./home-strings";

export type SwitcherBusiness = { id: string; name: string; roleText: string };

const focus = "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#00A8FF]";

// The business name in the top bar. Tap it to jump to another business or back to the full list.
export function BusinessSwitcher({
  businesses, currentId, labels,
}: { businesses: SwitcherBusiness[]; currentId: string; labels: { switchBiz: string; yourBiz: string; allBiz: string; opening: string } }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const current = businesses.find((b) => b.id === currentId);
  const pathname = usePathname();
  // The list stays open while the next business loads (its row shows a spinner), then closes.
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open]);

  return (
    <div ref={wrap} className="relative min-w-0 flex-1">
      <button type="button" onClick={() => setOpen(!open)} aria-haspopup="true" aria-expanded={open} aria-label={labels.switchBiz}
        className={`flex h-11 max-w-full items-center gap-1.5 rounded-xl px-1.5 ${focus}`}>
        <span className="truncate text-base font-bold">{current?.name ?? ""}</span>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0 text-(--k-muted)"><path d="M6 9l6 6 6-6" /></svg>
      </button>
      {open && (
        <div role="group" aria-label={labels.yourBiz}
          className="kami-drop origin-top-left absolute left-0 top-[50px] z-30 flex w-[min(300px,calc(100vw-32px))] flex-col gap-0.5 rounded-[14px] border border-(--k-line) bg-(--k-card) p-1.5 shadow-[0_8px_24px_rgba(15,42,68,0.16)]">
          {businesses.map((b) => {
            const selected = b.id === currentId;
            return (
              <PendingLink key={b.id} href={`/b/${b.id}`} status={labels.opening} iconAt="end" aria-current={selected ? "page" : undefined}
                onClick={() => { if (selected && pathname === `/b/${b.id}`) setOpen(false); }}
                icon={selected ? <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="text-(--k-link)"><path d="M20 6L9 17l-5-5" /></svg> : undefined}
                className={`flex min-h-[52px] items-center gap-2.5 rounded-lg px-2.5 py-1.5 ${selected ? "bg-(--k-tint)" : "hover:bg-(--k-hover)"} ${focus}`}>
                <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-(--k-app0-bg) text-[13px] font-bold text-(--k-app0-fg)">{initials(b.name)}</span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-[15px] font-semibold">{b.name}</span>
                  <span className="text-xs text-(--k-muted)">{b.roleText}</span>
                </span>
              </PendingLink>
            );
          })}
          <div className="my-1 h-px bg-(--k-line2)" />
          <PendingLink href="/" status={labels.opening} className={`flex min-h-11 items-center gap-2.5 rounded-lg px-2.5 text-[15px] font-semibold text-(--k-link) hover:bg-(--k-hover) ${focus}`}
            icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></svg>}>
            <span>{labels.allBiz}</span>
          </PendingLink>
        </div>
      )}
    </div>
  );
}
