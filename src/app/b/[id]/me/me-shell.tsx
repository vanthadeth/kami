"use client";

import { usePathname } from "next/navigation";
import { PendingIcon, PendingLink } from "@/components/pending-link";
import { focus } from "@/components/kit/styles";
import type { MeStrings } from "./me-strings";

// The frame of every Me page: a bottom bar on phones (Home, Role, a raised clock button, Leave, Menu) and a left sidebar on wide screens.
export type MeSection = "home" | "role" | "clock" | "leave" | "menu";

const ICONS: Record<MeSection, string> = {
  home: "M3 11l9-7 9 7 M5 10v10h14V10 M10 20v-6h4v6",
  role: "M3 7h18v13H3z M9 7V4h6v3 M3 13h18",
  clock: "M12 7v5l3 2 M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z",
  leave: "M7 3v3 M17 3v3 M4 8h16v13H4z",
  menu: "M4 6h16 M4 12h16 M4 18h16",
};

function Icon({ d, size = 24 }: { d: string; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
}

export function MeShell({ t, businessId, children }: { t: MeStrings; businessId: string; children: React.ReactNode }) {
  const path = usePathname();
  const base = `/b/${businessId}/me`;
  const hrefOf = (s: MeSection) => (s === "home" ? base : `${base}/${s}`);
  const isOn = (s: MeSection) => (s === "home" ? path === base : path.startsWith(`${base}/${s}`));
  const label: Record<MeSection, string> = { home: t.home, role: t.role, clock: t.clockPage, leave: t.leave, menu: t.menu };
  const side: MeSection[] = ["home", "role", "clock", "leave", "menu"];
  const bar: MeSection[] = ["home", "role", "leave", "menu"];

  return (
    <div className="flex flex-1 flex-col md:flex-row">
      <nav aria-label={t.menuLabel} className="hidden w-[220px] shrink-0 flex-col gap-1 border-r border-(--k-line2) bg-(--k-card) p-3 md:flex">
        {side.map((s) => (
          <PendingLink key={s} href={hrefOf(s)} status={t.opening} aria-current={isOn(s) ? "page" : undefined}
            className={`flex min-h-12 items-center gap-3 rounded-xl px-3 text-[15px] font-semibold ${isOn(s) ? "bg-(--k-tint) text-(--k-link)" : "text-(--k-muted) hover:bg-(--k-hover)"} ${focus}`}>
            <PendingIcon><Icon d={ICONS[s]} size={22} /></PendingIcon><span>{label[s]}</span>
          </PendingLink>
        ))}
      </nav>
      <div className="flex min-w-0 flex-1 flex-col px-4 pb-28 pt-4 md:px-8 md:pb-8 md:pt-7">{children}</div>
      <nav aria-label={t.menuLabel} className="fixed inset-x-0 bottom-0 z-20 flex h-[72px] items-end border-t border-(--k-line2) bg-(--k-card) px-2 pb-2 md:hidden">
        {bar.slice(0, 2).map((s) => <BarLink key={s} s={s} on={isOn(s)} href={hrefOf(s)} label={label[s]} status={t.opening} />)}
        <div className="flex flex-1 justify-center">
          <PendingLink href={hrefOf("clock")} status={t.opening} aria-label={t.clockPage} aria-current={isOn("clock") ? "page" : undefined}
            className={`-mt-[22px] flex h-16 w-16 items-center justify-center rounded-full border-4 border-(--k-bg) bg-[#22C55E] text-white shadow-lg ${focus}`}>
            <PendingIcon><Icon d={ICONS.clock} size={28} /></PendingIcon>
          </PendingLink>
        </div>
        {bar.slice(2).map((s) => <BarLink key={s} s={s} on={isOn(s)} href={hrefOf(s)} label={label[s]} status={t.opening} />)}
      </nav>
    </div>
  );
}

function BarLink({ s, on, href, label, status }: { s: MeSection; on: boolean; href: string; label: string; status: string }) {
  return (
    <PendingLink href={href} status={status} aria-current={on ? "page" : undefined}
      className={`flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${on ? "text-(--k-link)" : "text-(--k-muted)"} ${focus}`}>
      <PendingIcon><Icon d={ICONS[s]} /></PendingIcon><span>{label}</span>
    </PendingLink>
  );
}
