"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { PendingLink } from "@/components/pending-link";
import { SignOutButton } from "@/components/signout-button";

const focus = "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#00A8FF]";
const LINKS: [string, string][] = [["/platform", "Overview"], ["/platform/businesses", "Businesses"], ["/platform/plans", "Plans"], ["/platform/translations", "Translations"], ["/platform/log", "Platform log"]];

// Top bar for every console page: brand, sections with the current one marked, sign out.
export function ConsoleNav({ theme }: { theme: "light" | "dark" }) {
  const path = usePathname();
  const [dark, setDark] = useState(theme === "dark");
  function toggle(e: React.MouseEvent<HTMLButtonElement>) {
    const next = dark ? "light" : "dark";
    setDark(!dark);
    document.cookie = `kami-theme=${next}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
    e.currentTarget.closest("[data-theme]")?.setAttribute("data-theme", next);
  }
  const current = (href: string) => (href === "/platform" ? path === href : path.startsWith(href));
  return (
    <header className="bg-[#0F2A44] text-white">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-2">
        <span className="flex items-center gap-2.5 text-[15px] font-bold">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icons/icon.svg" alt="" width={28} height={28} />
          <span>KAMI <span className="font-medium text-[#C5D1DD]">platform console</span></span>
        </span>
        <nav aria-label="Console sections" className="order-3 flex w-full gap-1 overflow-x-auto sm:order-none sm:w-auto sm:flex-1">
          {LINKS.map(([href, label]) => (
            <PendingLink key={href} href={href} status="Opening, please wait." iconAt="end" aria-current={current(href) ? "page" : undefined}
              className={`inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 text-sm font-semibold ${current(href) ? "bg-white/15 text-white" : "text-[#C5D1DD] hover:bg-white/10"} ${focus}`}><span>{label}</span></PendingLink>
          ))}
        </nav>
        <button type="button" role="switch" aria-checked={dark} onClick={toggle} className={`ml-auto min-h-11 rounded-lg border border-white/30 px-4 text-sm font-semibold text-white hover:bg-white/10 sm:ml-0 ${focus}`}>{dark ? "Dark mode: on" : "Dark mode: off"}</button>
        <SignOutButton formClassName="" className={`min-h-11 rounded-lg border border-white/30 px-4 text-sm font-semibold text-white hover:bg-white/10 ${focus}`} />
      </div>
    </header>
  );
}
