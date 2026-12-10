"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { PendingLink } from "@/components/pending-link";
import { LiveStatus, ProgressBar } from "@/components/ui";
import { Flag } from "../login/provider-logos";
import { LANGUAGES, LANG_COOKIE, THEME_COOKIE, type LangId } from "../login/strings";
import { PREF_STRINGS } from "./preferences-strings";

const focus = "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#00A8FF]";
const YEAR = 60 * 60 * 24 * 365;
const saveCookie = (name: string, value: string) => { document.cookie = `${name}=${value}; path=/; max-age=${YEAR}; samesite=lax`; };
const check = <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="text-(--k-link)"><path d="M20 6L9 17l-5-5" /></svg>;

export function PreferencesView({ lang, theme }: { lang: LangId; theme: "light" | "dark" }) {
  const t = PREF_STRINGS[lang];
  const router = useRouter();
  const [switching, startSwitch] = useTransition();
  const [dark, setDark] = useState(theme === "dark");

  function pickLang(id: LangId) {
    if (id === lang || switching) return;
    saveCookie(LANG_COOKIE, id);
    startSwitch(() => router.refresh());
  }
  function pickTheme(next: "light" | "dark", el: HTMLElement) {
    setDark(next === "dark");
    saveCookie(THEME_COOKIE, next);
    el.closest("[data-theme]")?.setAttribute("data-theme", next);
  }

  const card = "flex flex-col gap-3 rounded-2xl border border-(--k-line) bg-(--k-card) p-4 md:p-6";
  const themes: { id: "light" | "dark"; label: string }[] = [{ id: "light", label: t.light }, { id: "dark", label: t.dark }];

  return (
    <div className="kami-enter flex flex-col gap-5">
      {switching && <ProgressBar />}
      <LiveStatus>{switching ? t.working : ""}</LiveStatus>
      <PendingLink href="/" status={t.opening} icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>}
        className={`flex min-h-11 w-fit items-center gap-1 rounded-lg text-[15px] font-semibold text-(--k-link) ${focus}`}>
        <span>{t.back}</span>
      </PendingLink>
      <div className="flex flex-col gap-1">
        <h1 className="text-[26px] font-bold leading-[34px]">{t.title}</h1>
        <p className="text-[15px] text-(--k-muted)">{t.sub}</p>
      </div>

      <section className={card} aria-labelledby="pf-lang">
        <div className="flex flex-col gap-1">
          <h2 id="pf-lang" className="text-lg font-bold">{t.language}</h2>
          <p className="text-sm text-(--k-muted)">{t.languageSub}</p>
        </div>
        <div className="flex flex-col gap-1.5">
          {LANGUAGES.map((l) => {
            const on = l.id === lang;
            return (
              <button key={l.id} type="button" onClick={() => pickLang(l.id)} disabled={switching} aria-pressed={on}
                className={`flex h-12 items-center gap-3 rounded-xl border px-3.5 text-base text-(--k-text) ${on ? "border-[#00A8FF] bg-(--k-tint) font-semibold" : "border-(--k-line) font-medium hover:bg-(--k-hover)"} ${focus}`}>
                <Flag id={l.id} />
                <span className="flex-1 text-left">{l.label}</span>
                {on && check}
              </button>
            );
          })}
        </div>
      </section>

      <section className={card} aria-labelledby="pf-theme">
        <div className="flex flex-col gap-1">
          <h2 id="pf-theme" className="text-lg font-bold">{t.theme}</h2>
          <p className="text-sm text-(--k-muted)">{t.themeSub}</p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {themes.map((o) => {
            const on = (o.id === "dark") === dark;
            return (
              <button key={o.id} type="button" onClick={(e) => pickTheme(o.id, e.currentTarget)} aria-pressed={on}
                className={`flex flex-col gap-2 rounded-xl border p-3 text-left ${on ? "border-[#00A8FF] bg-(--k-tint)" : "border-(--k-line) hover:bg-(--k-hover)"} ${focus}`}>
                <span aria-hidden="true" className="flex h-16 items-end gap-1.5 rounded-lg p-2" style={{ background: o.id === "dark" ? "#0b1520" : "#f4f7fa", border: "1px solid #94a3b8" }}>
                  <span className="h-6 w-1/3 rounded" style={{ background: o.id === "dark" ? "#13273a" : "#ffffff" }} />
                  <span className="h-9 w-1/3 rounded" style={{ background: o.id === "dark" ? "#00a8ff" : "#0f2a44" }} />
                </span>
                <span className="flex items-center gap-2 text-base font-semibold text-(--k-text)"><span className="flex-1">{o.label}</span>{on && check}</span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
