"use client";

import { useEffect, useState, type ReactNode } from "react";
import type { LangId, LanguageOption } from "@/app/login/strings";
import { Switch } from "./switch";
import { focus } from "./styles";
import { useLanguageSwitch, useThemeToggle } from "./preferences";
import { Spinner } from "@/components/ui";

export type PreferenceText = { heading: string; lightMode: string; darkMode: string; toLight: string; toDark: string; language: string };

const icon = { width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;
const mark = "shrink-0 text-(--k-muted)";
const rowBase = "flex min-h-12 items-center gap-2.5 bg-(--k-card) px-3";

// The "Preferences" block of the account menu: one inset group with a light/dark switch and a language row
// that opens the list of live languages right inside the menu. New preferences add one row of the same shape.
// `renderFlag` draws a language's flag; `onBusy` tells the parent to show the top progress bar while the text reloads.
// Leave out `languages` for a theme-only block (the console has one language).
export function PreferenceMenu({ t, theme, lang = "en", languages, renderFlag, onBusy }: {
  t: PreferenceText; theme: "light" | "dark"; lang?: LangId; languages?: LanguageOption[];
  renderFlag?: (id: string) => ReactNode; onBusy?: (busy: boolean) => void;
}) {
  const { dark, toggle } = useThemeToggle(theme);
  const { switching, pick } = useLanguageSwitch(lang);
  const [open, setOpen] = useState(false);
  useEffect(() => onBusy?.(switching), [switching, onBusy]);
  const current = languages?.find((l) => l.id === lang);
  const flag = renderFlag ?? (() => null);
  return (
    <>
      <span className="px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-[0.4px] text-(--k-muted)">{t.heading}</span>
      <div className="mb-1 overflow-hidden rounded-xl border border-(--k-line2)">
        <div className={`${rowBase} ${languages ? "border-b border-(--k-line2)" : ""} py-1`}>
          <svg {...icon} width={18} height={18} strokeWidth="2" className={mark}>
            {dark ? <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /> : <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>}
          </svg>
          <span className="flex-1 text-[15px] font-medium text-(--k-text)">{dark ? t.darkMode : t.lightMode}</span>
          <Switch checked={dark} onChange={(_next, e) => toggle(e)} label={dark ? t.toLight : t.toDark}
            thumb={dark
              ? <svg {...icon} stroke="#0B1F33" strokeWidth="2.2"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>
              : <svg {...icon} stroke="#0B1F33" strokeWidth="2.2"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>} />
        </div>
        {languages && <button type="button" onClick={() => setOpen(!open)} disabled={switching} aria-expanded={open} aria-busy={switching}
          className={`${rowBase} w-full text-left disabled:cursor-progress ${open ? "border-b border-(--k-line2)" : ""} ${focus}`}>
          <svg {...icon} width={18} height={18} strokeWidth="2" className={mark}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" /></svg>
          <span className="flex-1 text-[15px] font-medium text-(--k-text)">{t.language}</span>
          {current && <span className="flex items-center gap-1.5 text-sm text-(--k-muted)">{flag(current.id)}<span>{current.label}</span></span>}
          {switching
            ? <Spinner className="kami-spinner-flow text-(--k-link)" />
            : <svg {...icon} strokeWidth="2" className={mark}><path d={open ? "M6 9l6 6 6-6" : "M9 6l6 6-6 6"} /></svg>}
        </button>}
        {languages && open && (
          <ul role="listbox" aria-label={t.language} className="flex flex-col gap-0.5 bg-(--k-card) px-2 pb-2 pt-1">
            {languages.map((l) => (
              <li key={l.id} role="option" aria-selected={l.id === lang}>
                <button type="button" disabled={switching} onClick={() => { setOpen(false); pick(l.id as LangId); }}
                  className={`flex min-h-11 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-[15px] disabled:cursor-progress ${focus} ${l.id === lang ? "bg-(--k-tint) font-bold text-(--k-link)" : "text-(--k-text) hover:bg-(--k-hover)"}`}>
                  {flag(l.id)}
                  <span className="flex-1">{l.label}</span>
                  {l.id === lang && <svg {...icon} strokeWidth="2.4"><path d="M20 6L9 17l-5-5" /></svg>}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
