"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { LANG_COOKIE, THEME_COOKIE, type LangId } from "@/app/login/strings";

const YEAR = 60 * 60 * 24 * 365;

/** Saves a preference (theme or language) in a cookie for a year. */
export const saveCookie = (name: string, value: string) => { document.cookie = `${name}=${value}; path=/; max-age=${YEAR}; samesite=lax`; };

// Light/dark: changes at once (the page element carries the colours) and remembers the choice.
// Pass the click event so the page element that holds `data-theme` can be found.
export function useThemeToggle(initial: "light" | "dark") {
  const [dark, setDark] = useState(initial === "dark");
  // A menu that opens later starts from the page's real theme, not the one the server first sent.
  useEffect(() => {
    const now = document.querySelector("[data-theme]")?.getAttribute("data-theme");
    if (now === "dark" || now === "light") setDark(now === "dark");
  }, []);
  function toggle(e: React.MouseEvent<HTMLElement>) {
    const next = dark ? "light" : "dark";
    setDark(!dark);
    saveCookie(THEME_COOKIE, next);
    e.currentTarget.closest("[data-theme]")?.setAttribute("data-theme", next);
  }
  return { dark, toggle };
}

// Language: remembers the choice and reloads the page text from the server.
// `switching` is true until the new text arrives: show the top progress bar meanwhile.
export function useLanguageSwitch(current: LangId) {
  const router = useRouter();
  const [switching, start] = useTransition();
  function pick(id: LangId) {
    if (id === current) return;
    saveCookie(LANG_COOKIE, id);
    start(() => router.refresh());
  }
  return { switching, pick };
}
