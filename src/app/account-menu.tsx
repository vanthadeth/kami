"use client";

import { Avatar, avatarClass } from "@/components/kit/avatar";
import { useState } from "react";
import { PendingIcon, PendingLink } from "@/components/pending-link";
import { LiveStatus, ProgressBar, Spinner } from "@/components/ui";
import { Flag } from "./login/provider-logos";
import { type LangId, type LanguageOption } from "./login/strings";
import { focus } from "@/components/kit/styles";
import { MenuPanel, useMenu } from "@/components/kit/menu";
import { PreferenceMenu } from "@/components/kit/preference-menu";

export type MenuText = {
  account: string; openProfile: string; preferences: string; lightMode: string; darkMode: string; toLight: string; toDark: string;
  language: string; security: string; helpTranslate: string; signOut: string; kamiId: string; copy: string; copied: string; opening: string; working: string;
};

const row = `flex h-11 items-center gap-2.5 rounded-lg px-3 text-[15px] font-medium text-(--k-text) hover:bg-(--k-hover) ${focus}`;
const icon = { width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

const mark = "shrink-0 text-(--k-muted)";
const ShieldIcon = () => <svg {...icon} width={18} height={18} strokeWidth="2" className={mark}><path d="M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6z" /><path d="M9 12l2 2 4-4" /></svg>;
const GlobeIcon = () => <svg {...icon} width={18} height={18} strokeWidth="2" className={mark}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9S14.500 18.400 12 21c-2.500-2.600-3.800-5.600-3.800-9S9.500 5.600 12 3z" /></svg>;
const SignOutIcon = () => <svg {...icon} width={18} height={18} strokeWidth="2" className={mark}><path d="M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3M16 8l4 4-4 4M20 12H9" /></svg>;

// Avatar, name and position. Tapping it opens My profile.
function Header({ t, name, initials, subtitle }: { t: MenuText; name: string; initials: string; subtitle: string }) {
  return (
    <div className="mb-1 border-b border-(--k-line2) pb-2">
      <PendingLink href="/profile" status={t.opening} aria-label={`${t.openProfile}: ${name}`}
        className={`flex min-w-0 items-center gap-3 rounded-lg px-3 py-2 hover:bg-(--k-hover) ${focus}`}>
        <Avatar>{initials}</Avatar>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-[15px] font-bold text-(--k-text)">{name}</span>
          {subtitle && <span className="truncate text-[13px] font-medium text-(--k-muted)">{subtitle}</span>}
        </span>
      </PendingLink>
    </div>
  );
}

// The KAMI ID as its own menu row: ID icon in front, copy button at the end.
function IdRow({ t, kamiId }: { t: MenuText; kamiId: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try { await navigator.clipboard.writeText(kamiId); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { setCopied(false); }
  }
  return (
    <div className="mb-0.5 flex min-h-11 items-center gap-2.5 px-3">
      <svg {...icon} width={18} height={18} strokeWidth="2" className="shrink-0 text-(--k-muted)"><rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="9" cy="11" r="2" /><path d="M6.5 16c.6-1.4 1.6-2 2.5-2s1.9.6 2.5 2M14 10h4M14 14h3" /></svg>
      <span className="flex-1 font-mono text-sm font-semibold tracking-widest text-(--k-text)" aria-label={t.kamiId}>{kamiId}</span>
      <button type="button" onClick={copy} aria-label={`${t.copy} ${t.kamiId}`} title={copied ? t.copied : t.copy}
        className={`-mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-(--k-link) hover:bg-(--k-hover) ${focus}`}>
        {copied
          ? <svg {...icon} strokeWidth="2.4"><path d="M20 6L9 17l-5-5" /></svg>
          : <svg {...icon} strokeWidth="2"><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V6a2 2 0 0 1 2-2h9" /></svg>}
        <span role="status" aria-live="polite" className="sr-only">{copied ? t.copied : ""}</span>
      </button>
    </div>
  );
}

// The avatar button at the top right and the list it opens.
export function AccountMenu({ lang, languages, theme, t, name, initials, kamiId, subtitle = "" }: { lang: LangId; languages: LanguageOption[]; theme: "light" | "dark"; t: MenuText; name: string; initials: string; kamiId: string; subtitle?: string }) {
  const { open, setOpen, wrap } = useMenu();
  const [langBusy, setLangBusy] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const busy = langBusy || signingOut;


  return (
    <div ref={wrap} className="relative">
      {busy && <ProgressBar />}
      <LiveStatus>{busy ? t.working : ""}</LiveStatus>
      <button type="button" onClick={() => setOpen(!open)} aria-label={t.account} aria-haspopup="true" aria-expanded={open}
        className={`${avatarClass()} ${focus}`}>
        {initials}
      </button>
      {open && (
        <MenuPanel align="right" label={t.account} className="top-[52px] z-30 w-64">
          <Header t={t} name={name} initials={initials} subtitle={subtitle} />
          {kamiId && <IdRow t={t} kamiId={kamiId} />}
          <PreferenceMenu t={{ heading: t.preferences, lightMode: t.lightMode, darkMode: t.darkMode, toLight: t.toLight, toDark: t.toDark, language: t.language }}
            theme={theme} lang={lang} languages={languages} renderFlag={(id) => <Flag id={id} />} onBusy={setLangBusy} />
          <div className="my-1 h-px bg-(--k-line2)" />
          <PendingLink href="/security" status={t.opening} className={row}><PendingIcon><ShieldIcon /></PendingIcon><span className="flex-1 text-left">{t.security}</span></PendingLink>
          <PendingLink href="/translate" status={t.opening} className={row}><PendingIcon><GlobeIcon /></PendingIcon><span className="flex-1 text-left">{t.helpTranslate}</span></PendingLink>
          <form action="/auth/signout" method="post" onSubmit={(e) => { if (signingOut) e.preventDefault(); else setSigningOut(true); }}>
            <button type="submit" disabled={signingOut} aria-busy={signingOut} className={`${row} w-full enabled:hover:bg-(--k-hover) disabled:cursor-progress`}>
              {signingOut ? <span className="kami-spinner-swap"><SignOutIcon /><Spinner /></span> : <SignOutIcon />}
              <span className="flex-1 text-left">{t.signOut}</span>
            </button>
          </form>
        </MenuPanel>
      )}
    </div>
  );
}
