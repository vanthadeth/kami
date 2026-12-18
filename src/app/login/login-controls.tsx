"use client";

import { useState } from "react";
import { LiveStatus, ProgressBar } from "@/components/ui";
import { Flag } from "./provider-logos";
import { type LangId, type LanguageOption, type Strings } from "./strings";
import { MenuPanel, useMenu } from "@/components/kit/menu";
import { PreferenceMenu } from "@/components/kit/preference-menu";

const iconBtn =
  "flex h-11 w-11 items-center justify-center rounded-xl border border-(--k-line) bg-(--k-card) text-(--k-text) focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#00A8FF]";

// Top-right of the sign-in page: one Preferences button that opens the shared light/dark and language block.
export function LoginControls({ lang, languages, theme, t }: { lang: LangId; languages: LanguageOption[]; theme: "light" | "dark"; t: Strings }) {
  const { open, setOpen, wrap } = useMenu();
  // Switching language reloads the page text from the server: show the top bar until it arrives.
  const [switching, setSwitching] = useState(false);
  return (
    <div ref={wrap} className="relative flex items-center gap-2">
      {switching && <ProgressBar />}
      <LiveStatus>{switching ? t.working : ""}</LiveStatus>
      <button type="button" onClick={() => setOpen(!open)} aria-label={t.preferences} aria-haspopup="true" aria-expanded={open} aria-busy={switching} className={iconBtn}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 7h10M18 7h2M4 17h2M10 17h10" />
          <circle cx="16" cy="7" r="2" />
          <circle cx="8" cy="17" r="2" />
        </svg>
      </button>
      {open && (
        <MenuPanel align="right" label={t.preferences} className="top-[52px] z-10 w-64">
          <PreferenceMenu t={{ heading: t.preferences, lightMode: t.lightMode, darkMode: t.darkMode, toLight: t.toLight, toDark: t.toDark, language: t.language }}
            theme={theme} lang={lang} languages={languages} renderFlag={(id) => <Flag id={id} />} onBusy={setSwitching} />
        </MenuPanel>
      )}
    </div>
  );
}
