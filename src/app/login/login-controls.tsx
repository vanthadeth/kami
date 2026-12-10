"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { LiveStatus, ProgressBar } from "@/components/ui";
import { useRouter } from "next/navigation";
import { Flag } from "./provider-logos";
import { LANGUAGES, LANG_COOKIE, MAX_LANGUAGES_SHOWN, THEME_COOKIE, type LangId, type Strings } from "./strings";

const YEAR = 60 * 60 * 24 * 365;

function saveCookie(name: string, value: string) {
  document.cookie = `${name}=${value}; path=/; max-age=${YEAR}; samesite=lax`;
}

const iconBtn =
  "flex h-11 w-11 items-center justify-center rounded-xl border border-(--k-line) bg-(--k-card) text-(--k-text) focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#00A8FF]";

// Top-right of the sign-in page: light/dark button and the language globe with its list.
export function LoginControls({ lang, theme, t }: { lang: LangId; theme: "light" | "dark"; t: Strings }) {
  const router = useRouter();
  const [dark, setDark] = useState(theme === "dark");
  const [open, setOpen] = useState(false);
  // Switching language reloads the page text from the server: show the top bar until it arrives.
  const [switching, startSwitch] = useTransition();
  const wrap = useRef<HTMLDivElement>(null);

  // Close the list when you tap elsewhere or press Escape.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function toggleTheme(e: React.MouseEvent<HTMLButtonElement>) {
    const next = dark ? "light" : "dark";
    setDark(!dark);
    saveCookie(THEME_COOKIE, next);
    // Switch right away; the page element carries the colours.
    e.currentTarget.closest("[data-theme]")?.setAttribute("data-theme", next);
  }

  function pickLang(id: LangId) {
    setOpen(false);
    if (id === lang) return;
    saveCookie(LANG_COOKIE, id);
    startSwitch(() => router.refresh());
  }

  const shown = LANGUAGES.length > MAX_LANGUAGES_SHOWN ? LANGUAGES.slice(0, MAX_LANGUAGES_SHOWN) : LANGUAGES;
  const hasMore = LANGUAGES.length > MAX_LANGUAGES_SHOWN;

  return (
    <div className="flex items-center gap-2">
      {switching && <ProgressBar />}
      <LiveStatus>{switching ? t.working : ""}</LiveStatus>
      <button type="button" onClick={toggleTheme} aria-pressed={dark} aria-label={dark ? t.toLight : t.toDark} className={iconBtn}>
        {dark ? (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
          </svg>
        ) : (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
          </svg>
        )}
      </button>

      <div ref={wrap} className="relative">
        <button type="button" onClick={() => setOpen(!open)} disabled={switching} aria-busy={switching} aria-label={t.language} aria-haspopup="true" aria-expanded={open} className={`${iconBtn} disabled:cursor-progress disabled:opacity-60`}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path d="M3 12h18" />
            <path d="M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
          </svg>
        </button>
        {open && (
          <div role="group" aria-label={t.chooseLanguage} className="kami-drop origin-top-right absolute right-0 top-[52px] z-10 flex w-[220px] flex-col gap-0.5 rounded-[14px] border border-(--k-line) bg-(--k-card) p-1.5 shadow-[0_8px_24px_rgba(15,42,68,0.16)]">
            {shown.map((l) => {
              const selected = l.id === lang;
              return (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => pickLang(l.id)}
                  aria-pressed={selected}
                  className={`flex h-11 items-center gap-2 rounded-lg px-3 text-[15px] text-(--k-text) ${selected ? "bg-(--k-tint) font-semibold" : "font-medium hover:bg-(--k-hover)"}`}
                >
                  <Flag id={l.id} />
                  <span className="flex-1 text-left">{l.label}</span>
                  {selected && (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="text-(--k-link)">
                      <path d="M20 6L9 17l-5-5" />
                    </svg>
                  )}
                </button>
              );
            })}
            {hasMore && (
              <button type="button" onClick={() => setOpen(false)} className="mt-1 flex h-11 items-center gap-2 rounded-b-lg border-t border-(--k-line2) px-3 text-[15px] font-semibold text-(--k-link)">
                <span className="flex-1 text-left">{t.moreLanguages}</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M9 6l6 6-6 6" />
                </svg>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
