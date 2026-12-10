"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { PendingLink } from "@/components/pending-link";
import { Select } from "@/components/select";
import { LiveStatus, ProgressBar, Spinner } from "@/components/ui";
import { useOutsideDismiss } from "@/components/use-outside-dismiss";
import { Flag } from "./login/provider-logos";
import { LANGUAGES, LANG_COOKIE, THEME_COOKIE, type LangId } from "./login/strings";

export type MenuText = {
  account: string; openProfile: string; preferences: string; lightMode: string; darkMode: string; toLight: string; toDark: string;
  language: string; security: string; signOut: string; kamiId: string; copy: string; copied: string; opening: string; working: string;
};

const YEAR = 60 * 60 * 24 * 365;
const saveCookie = (name: string, value: string) => { document.cookie = `${name}=${value}; path=/; max-age=${YEAR}; samesite=lax`; };
const focus = "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#00A8FF]";
const row = `flex h-11 items-center gap-2.5 rounded-lg px-3 text-[15px] font-medium text-(--k-text) hover:bg-(--k-hover) ${focus}`;
const heading = "px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-[0.4px] text-(--k-muted)";
const icon = { width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

const mark = "shrink-0 text-(--k-muted)";
const GlobeIcon = () => <svg {...icon} strokeWidth="2" className={mark}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></svg>;
const ShieldIcon = () => <svg {...icon} width={18} height={18} strokeWidth="2" className={mark}><path d="M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6z" /><path d="M9 12l2 2 4-4" /></svg>;
const SignOutIcon = () => <svg {...icon} width={18} height={18} strokeWidth="2" className={mark}><path d="M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3M16 8l4 4-4 4M20 12H9" /></svg>;

// Name, KAMI ID with a copy button. Tapping the avatar or name opens My profile.
function Header({ t, name, initials, kamiId }: { t: MenuText; name: string; initials: string; kamiId: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try { await navigator.clipboard.writeText(kamiId); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { setCopied(false); }
  }
  return (
    <div className="mb-1 flex items-center gap-1 border-b border-(--k-line2) pb-2">
      <PendingLink href="/profile" status={t.opening} aria-label={`${t.openProfile}: ${name}`}
        className={`flex min-w-0 flex-1 items-center gap-3 rounded-lg px-3 py-2 hover:bg-(--k-hover) ${focus}`}>
        <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#22C55E] text-[15px] font-bold text-[#0F2A44]">{initials}</span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-[15px] font-bold text-(--k-text)">{name}</span>
          {kamiId && <span className="font-mono text-[13px] font-semibold tracking-widest text-(--k-muted)">{kamiId}</span>}
        </span>
      </PendingLink>
      {kamiId && (
        <button type="button" onClick={copy} aria-label={`${t.copy} ${t.kamiId}`} title={copied ? t.copied : t.copy}
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-(--k-link) hover:bg-(--k-hover) ${focus}`}>
          {copied
            ? <svg {...icon} strokeWidth="2.4"><path d="M20 6L9 17l-5-5" /></svg>
            : <svg {...icon} strokeWidth="2"><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V6a2 2 0 0 1 2-2h9" /></svg>}
          <span role="status" aria-live="polite" className="sr-only">{copied ? t.copied : ""}</span>
        </button>
      )}
    </div>
  );
}

// Light/dark switch. The colours are CSS variables on the page, so it changes instantly.
function ThemeRow({ t, theme }: { t: MenuText; theme: "light" | "dark" }) {
  const [dark, setDark] = useState(theme === "dark");
  function toggle(e: React.MouseEvent<HTMLButtonElement>) {
    const next = dark ? "light" : "dark";
    setDark(!dark);
    saveCookie(THEME_COOKIE, next);
    e.currentTarget.closest("[data-theme]")?.setAttribute("data-theme", next);
  }
  return (
    <div className="flex min-h-12 items-center gap-3 px-3 py-1">
      {dark
        ? <svg {...icon} width={18} height={18} strokeWidth="2" className={mark}><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>
        : <svg {...icon} width={18} height={18} strokeWidth="2" className={mark}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>}
      <span className="flex-1 text-[15px] font-medium text-(--k-text)">{dark ? t.darkMode : t.lightMode}</span>
      <button type="button" role="switch" aria-checked={dark} aria-label={dark ? t.toLight : t.toDark} onClick={toggle}
        className={`flex h-8 w-[58px] shrink-0 items-center rounded-full p-[3px] ${dark ? "bg-[#00A8FF]" : "bg-(--k-field)"} ${focus}`}>
        <span className={`flex h-[26px] w-[26px] items-center justify-center rounded-full bg-white shadow-[0_1px_3px_rgba(15,42,68,0.3)] ${dark ? "ml-[26px]" : ""}`}>
          {dark
            ? <svg {...icon} stroke="#0B1F33" strokeWidth="2.2"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>
            : <svg {...icon} stroke="#0B1F33" strokeWidth="2.2"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>}
        </span>
      </button>
    </div>
  );
}

// The text on every page comes from the server, so a language change reloads it.
function LanguageRow({ t, lang, onBusy }: { t: MenuText; lang: LangId; onBusy: (busy: boolean) => void }) {
  const router = useRouter();
  const [switching, startSwitch] = useTransition();
  useEffect(() => onBusy(switching), [switching, onBusy]);
  function pick(id: string) {
    if (id === lang) return;
    saveCookie(LANG_COOKIE, id);
    startSwitch(() => router.refresh());
  }
  return (
    <div className="flex flex-col gap-1.5 px-3 pb-2 pt-1">
      <span className="flex items-center gap-2 text-[15px] font-medium text-(--k-text)"><GlobeIcon />{t.language}</span>
      <Select size="sm" ariaLabel={t.language} value={lang} onChange={pick} disabled={switching}
        options={LANGUAGES.map((l) => ({ value: l.id, label: l.label, icon: <Flag id={l.id} /> }))} />
    </div>
  );
}

// The avatar button at the top right and the list it opens.
export function AccountMenu({ lang, theme, t, name, initials, kamiId }: { lang: LangId; theme: "light" | "dark"; t: MenuText; name: string; initials: string; kamiId: string }) {
  const [open, setOpen] = useState(false);
  const [langBusy, setLangBusy] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const busy = langBusy || signingOut;

  useOutsideDismiss(open, wrap, () => setOpen(false));
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div ref={wrap} className="relative">
      {busy && <ProgressBar />}
      <LiveStatus>{busy ? t.working : ""}</LiveStatus>
      <button type="button" onClick={() => setOpen(!open)} aria-label={t.account} aria-haspopup="true" aria-expanded={open}
        className={`flex h-11 w-11 items-center justify-center rounded-full bg-[#22C55E] text-sm font-bold text-[#0F2A44] ${focus}`}>
        {initials}
      </button>
      {open && (
        <div role="group" aria-label={t.account}
          className="kami-drop origin-top-right absolute right-0 top-[52px] z-30 flex w-64 flex-col gap-0.5 rounded-[14px] border border-(--k-line) bg-(--k-card) p-1.5 shadow-[0_8px_24px_rgba(15,42,68,0.16)]">
          <Header t={t} name={name} initials={initials} kamiId={kamiId} />
          <span className={heading}>{t.preferences}</span>
          <ThemeRow t={t} theme={theme} />
          <LanguageRow t={t} lang={lang} onBusy={setLangBusy} />
          <div className="my-1 h-px bg-(--k-line2)" />
          <PendingLink href="/security" status={t.opening} className={row}><ShieldIcon /><span className="flex-1 text-left">{t.security}</span></PendingLink>
          <form action="/auth/signout" method="post" onSubmit={(e) => { if (signingOut) e.preventDefault(); else setSigningOut(true); }}>
            <button type="submit" disabled={signingOut} aria-busy={signingOut} className={`${row} w-full enabled:hover:bg-(--k-hover) disabled:cursor-progress`}>
              <SignOutIcon />
              <span className="flex-1 text-left">{t.signOut}</span>
              {signingOut && <Spinner className="text-(--k-link)" />}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
