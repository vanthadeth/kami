"use client";

import { usePathname } from "next/navigation";
import { PendingLink } from "@/components/pending-link";
import { focus } from "./styles";

export type NavItem = { href: string; label: string; exact?: boolean };

// A row or column of section links on the dark navy bar. The current page is highlighted and each tap shows the spinner.
// The console uses it in its top bar and its sidebar; the Me app can reuse it with a bottom bar later.
export function AppNavLinks({ items, label, className, status = "Opening, please wait." }: { items: NavItem[]; label: string; className: string; status?: string }) {
  const path = usePathname();
  const current = (i: NavItem) => (i.exact ? path === i.href : path.startsWith(i.href));
  return (
    <nav aria-label={label} className={className}>
      {items.map((i) => (
        <PendingLink key={i.href} href={i.href} status={status} iconAt="end" aria-current={current(i) ? "page" : undefined}
          className={`inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 text-sm font-semibold ${current(i) ? "bg-white/15 text-white" : "text-[#C5D1DD] hover:bg-white/10"} ${focus}`}>
          <span>{i.label}</span>
        </PendingLink>
      ))}
    </nav>
  );
}
