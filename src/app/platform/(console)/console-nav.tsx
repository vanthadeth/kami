"use client";

import { AppNavLinks, type NavItem } from "@/components/kit/app-nav";
import { SignOutButton } from "@/components/signout-button";
import { focus } from "@/components/kit/styles";
import { useThemeToggle } from "@/components/kit/preferences";

const LINKS: NavItem[] = [{ href: "/platform", label: "Overview", exact: true }, { href: "/platform/businesses", label: "Businesses" }, { href: "/platform/plans", label: "Plans" }, { href: "/platform/translations", label: "Translations" }, { href: "/platform/log", label: "Platform log" }];

// Navigation for every console page: a left sidebar on wide screens, a top bar on phones and tablets.
export function ConsoleNav({ theme }: { theme: "light" | "dark" }) {
  const { dark, toggle } = useThemeToggle(theme);
  const brand = (
    <span className="flex items-center gap-2.5 text-[15px] font-bold">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/icons/icon.svg" alt="" width={28} height={28} />
      <span>KAMI <span className="font-medium text-[#C5D1DD]">platform console</span></span>
    </span>
  );
  const themeBtn = (cls: string) => (
    <button type="button" role="switch" aria-checked={dark} onClick={toggle} className={`min-h-11 rounded-lg border border-white/30 px-4 text-sm font-semibold text-white hover:bg-white/10 ${cls} ${focus}`}>{dark ? "Dark mode: on" : "Dark mode: off"}</button>
  );
  return (
    <>
      <header className="bg-[#0F2A44] text-white lg:hidden">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-2">
          {brand}
          <AppNavLinks items={LINKS} label="Console sections" className="order-3 flex w-full gap-1 overflow-x-auto sm:order-none sm:w-auto sm:flex-1" />
          {themeBtn("ml-auto sm:ml-0")}
          <SignOutButton formClassName="" className={`min-h-11 rounded-lg border border-white/30 px-4 text-sm font-semibold text-white hover:bg-white/10 ${focus}`} />
        </div>
      </header>
      <aside className="hidden w-60 shrink-0 flex-col gap-6 bg-[#0F2A44] px-3 py-5 text-white lg:sticky lg:top-0 lg:flex lg:h-dvh">
        <div className="px-2">{brand}</div>
        <AppNavLinks items={LINKS} label="Console sections" className="flex flex-1 flex-col gap-1 overflow-y-auto" />
        <div className="flex flex-col gap-2">
          {themeBtn("w-full")}
          <SignOutButton formClassName="" className={`min-h-11 w-full rounded-lg border border-white/30 px-4 text-sm font-semibold text-white hover:bg-white/10 ${focus}`} />
        </div>
      </aside>
    </>
  );
}
