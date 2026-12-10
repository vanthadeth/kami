"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { LiveStatus, ProgressBar, Spinner } from "@/components/ui";
import { useRouter } from "next/navigation";
import { useOutsideDismiss } from "@/components/use-outside-dismiss";
import { PendingLink } from "@/components/pending-link";
import { Flag } from "./login/provider-logos";
import { LANGUAGES, LANG_COOKIE, MAX_LANGUAGES_SHOWN, THEME_COOKIE, type LangId } from "./login/strings";

const YEAR = 60 * 60 * 24 * 365;
const saveCookie = (name: string, value: string) => {
  document.cookie = `${name}=${value}; path=/; max-age=${YEAR}; samesite=lax`;
};

// The avatar button at the top right. Its list holds who you are, light/dark, language and sign out.
export type MenuText = {
  account: string; lightMode: string; darkMode: string; toLight: string; toDark: string;
  language: string; moreLanguages: string; signOut: string; profile: string; opening: string; kamiId: string; copy: string; copied: string; working: string;
};

export function AccountMenu({
  lang, theme, t, name, email, initials, kamiId,
}: { lang: LangId; theme: "light" | "dark"; t: MenuText; name: string; email: string; initials: string; kamiId: string }) {
  const router = useRouter();
  const [dark, setDark] = useState(theme === "dark");
  const [open, setOpen] = useState(false);
  // Switching language reloads the page text from the server: show the top bar until it arrives.
  const [switching, startSwitch] = useTransition();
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

  function toggleTheme(e: React.MouseEvent<HTMLButtonElement>) {
    const next = dark ? "light" : "dark";
    setDark(!dark);
    saveCookie(THEME_COOKIE, next);
    e.currentTarget.closest("[data-theme]")?.setAttribute("data-theme", next);
  }
  async function copyId() {
    try { await navigator.clipboard.writeText(kamiId); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { setCopied(false); }
  }
  function pickLang(id: LangId) {
    setOpen(false);
    if (id === lang) return;
    saveCookie(LANG_COOKIE, id);
    startSwitch(() => router.refresh());
  }

  const shown = LANGUAGES.slice(0, MAX_LANGUAGES_SHOWN);
  const hasMore = LANGUAGES.length > MAX_LANGUAGES_SHOWN;
  const focus = "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#00A8FF]";

  return (
    <div ref={wrap} className="relative">
      {(switching || signingOut) && <ProgressBar />}
      <LiveStatus>{switching || signingOut ? t.working : ""}</LiveStatus>
      <button type="button" onClick={() => setOpen(!open)} disabled={switching} aria-busy={switching} aria-label={t.account} aria-haspopup="true" aria-expanded={open}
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
          <PendingLink href="/profile" status={t.opening}
            className={`flex h-11 items-center gap-2.5 rounded-lg px-3 text-[15px] font-medium text-(--k-text) hover:bg-(--k-hover) ${focus}`}>
            <span className="flex-1 text-left">{t.profile}</span>
          </PendingLink>
          {kamiId && (
            <div className="flex min-h-12 items-center gap-2 px-3 py-1">
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="text-xs font-semibold uppercase tracking-[0.4px] text-(--k-muted)">{t.kamiId}</span>
                <span className="font-mono text-[15px] font-semibold tracking-widest text-(--k-text)">{kamiId}</span>
              </div>
              <button type="button" onClick={copyId} className={`flex h-11 items-center rounded-lg px-3 text-sm font-semibold text-(--k-link) hover:bg-(--k-hover) ${focus}`}>{copied ? t.copied : t.copy}</button>
            </div>
          )}
          <div className="flex min-h-12 items-center gap-3 px-3 py-1">
            <span className="flex-1 text-[15px] font-medium text-(--k-text)">{dark ? t.darkMode : t.lightMode}</span>
            <button type="button" role="switch" aria-checked={dark} aria-label={dark ? t.toLight : t.toDark} onClick={toggleTheme}
              className={`flex h-8 w-[58px] shrink-0 items-center rounded-full p-[3px] ${dark ? "bg-[#00A8FF]" : "bg-(--k-field)"} ${focus}`}>
              <span className={`flex h-[26px] w-[26px] items-center justify-center rounded-full bg-white shadow-[0_1px_3px_rgba(15,42,68,0.3)] ${dark ? "ml-[26px]" : ""}`}>
                {dark ? (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0B1F33" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>
                ) : (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0B1F33" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
                )}
              </span>
            </button>
          </div>
          <div className="my-1 h-px bg-(--k-line2)" />
          <span className="px-3 py-1 text-xs font-semibold uppercase tracking-[0.4px] text-(--k-muted)">{t.language}</span>
          {shown.map((l) => {
            const selected = l.id === lang;
            return (
              <button key={l.id} type="button" onClick={() => pickLang(l.id)} disabled={switching} aria-pressed={selected}
                className={`flex h-11 items-center gap-2.5 rounded-lg px-3 text-[15px] text-(--k-text) ${selected ? "bg-(--k-tint) font-semibold" : "font-medium hover:bg-(--k-hover)"} ${focus}`}>
                <Flag id={l.id} />
                <span className="flex-1 text-left">{l.label}</span>
                {selected && (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="text-(--k-link)"><path d="M20 6L9 17l-5-5" /></svg>
                )}
              </button>
            );
          })}
          {hasMore && (
            <button type="button" onClick={() => setOpen(false)} className={`flex h-11 items-center gap-2 rounded-lg px-3 text-[15px] font-semibold text-(--k-link) ${focus}`}>
              <span className="flex-1 text-left">{t.moreLanguages}</span>
            </button>
          )}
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
