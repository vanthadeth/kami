"use client";

import { useEffect, useRef, useState } from "react";
import { LiveStatus, ProgressBar, Spinner } from "@/components/ui";
import { PendingLink } from "@/components/pending-link";
import { useOutsideDismiss } from "@/components/use-outside-dismiss";

// The avatar button at the top right. Its list holds who you are, My profile, Preferences and sign out.
export type MenuText = {
  account: string; signOut: string; profile: string; preferences: string; opening: string;
  kamiId: string; copy: string; copied: string; working: string;
};

export function AccountMenu({
  t, name, email, initials, kamiId,
}: { t: MenuText; name: string; email: string; initials: string; kamiId: string }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);

  useOutsideDismiss(open, wrap, () => setOpen(false));
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  async function copyId() {
    try { await navigator.clipboard.writeText(kamiId); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { setCopied(false); }
  }

  const focus = "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#00A8FF]";
  const item = `flex h-11 items-center gap-2.5 rounded-lg px-3 text-[15px] font-medium text-(--k-text) hover:bg-(--k-hover) ${focus}`;

  return (
    <div ref={wrap} className="relative">
      {signingOut && <ProgressBar />}
      <LiveStatus>{signingOut ? t.working : ""}</LiveStatus>
      <button type="button" onClick={() => setOpen(!open)} aria-label={t.account} aria-haspopup="true" aria-expanded={open}
        className={`flex h-11 w-11 items-center justify-center rounded-full bg-[#22C55E] text-sm font-bold text-[#0F2A44] ${focus}`}>
        {initials}
      </button>
      {open && (
        <div role="group" aria-label={t.account}
          className="kami-drop origin-top-right absolute right-0 top-[52px] z-30 flex w-60 flex-col gap-0.5 rounded-[14px] border border-(--k-line) bg-(--k-card) p-1.5 shadow-[0_8px_24px_rgba(15,42,68,0.16)]">
          <div className="mb-1 flex items-center gap-3 border-b border-(--k-line2) px-3 pb-3 pt-2.5">
            <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#22C55E] text-[15px] font-bold text-[#0F2A44]">{initials}</span>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="truncate text-[15px] font-bold text-(--k-text)">{name}</span>
              <span className="truncate text-[13px] text-(--k-muted)">{email}</span>
            </div>
          </div>
          {kamiId && (
            <div className="flex min-h-12 items-center gap-2 px-3 py-1">
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="text-xs font-semibold uppercase tracking-[0.4px] text-(--k-muted)">{t.kamiId}</span>
                <span className="font-mono text-[15px] font-semibold tracking-widest text-(--k-text)">{kamiId}</span>
              </div>
              <button type="button" onClick={copyId} className={`flex h-11 items-center rounded-lg px-3 text-sm font-semibold text-(--k-link) hover:bg-(--k-hover) ${focus}`}>{copied ? t.copied : t.copy}</button>
            </div>
          )}
          <PendingLink href="/profile" status={t.opening} className={item}><span className="flex-1 text-left">{t.profile}</span></PendingLink>
          <PendingLink href="/preferences" status={t.opening} className={item}><span className="flex-1 text-left">{t.preferences}</span></PendingLink>
          <div className="my-1 h-px bg-(--k-line2)" />
          <form action="/auth/signout" method="post" onSubmit={(e) => { if (signingOut) e.preventDefault(); else setSigningOut(true); }}>
            <button type="submit" disabled={signingOut} aria-busy={signingOut}
              className={`flex h-11 w-full items-center gap-2.5 rounded-lg px-3 text-[15px] font-medium text-(--k-text) enabled:hover:bg-(--k-hover) disabled:cursor-progress ${focus}`}>
              <span className="flex-1 text-left">{t.signOut}</span>
              {signingOut && <Spinner className="text-(--k-link)" />}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
