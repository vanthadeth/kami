"use client";

import { PendingLink } from "@/components/pending-link";
import { Spinner } from "@/components/ui";
import { useState } from "react";
import type { AppDef } from "@/lib/apps";
import type { SubPhase } from "@/lib/subscription";
import type { LangId } from "../../login/strings";
import { LAUNCH_STRINGS } from "./launcher-strings";

const focus = "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#00A8FF]";
const TONE: Record<SubPhase, [string, string, string]> = {
  trial: ["var(--k-tint)", "var(--k-link)", "#00A8FF"],
  ending: ["var(--k-warn-bg)", "var(--k-warn-text)", "#F59E0B"],
  grace: ["var(--k-grace-bg)", "var(--k-grace-text)", "#F97316"],
  readonly: ["var(--k-ro-bg)", "var(--k-ro-text)", "#94A3B8"],
  paused: ["var(--k-ro-bg)", "var(--k-ro-text)", "#94A3B8"],
  paid: ["var(--k-ok-bg)", "var(--k-ok-text)", "#22C55E"],
};

function Icon({ d, size = 24 }: { d: string; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
}
const iconBox = (p: number) => ({ background: `var(--k-app${p}-bg)`, color: `var(--k-app${p}-fg)` });

export type LauncherData = {
  businessId: string; greetingIndex: 0 | 1 | 2; firstName: string; roleText: string; isOwner: boolean;
  phase: SubPhase; daysLeft: number; apps: AppDef[];
};

export function LauncherView({ lang, data }: { lang: LangId; data: LauncherData }) {
  const t = LAUNCH_STRINGS[lang];
  const [q, setQ] = useState("");
  const { phase, isOwner } = data;
  const tone = TONE[phase];
  const viewOnly = phase === "readonly" || phase === "paused";
  const nameOf = (a: AppDef) => (lang === "km" ? a.km : a.en);
  const query = q.trim().toLowerCase();
  const shown = data.apps.filter((a) => !query || a.en[0].toLowerCase().includes(query) || nameOf(a)[0].toLowerCase().includes(query));
  const work = shown.filter((a) => a.group === "work");
  const admin = shown.filter((a) => a.group === "admin");

  const bannerText = phase === "ending" ? t.bEnding(data.daysLeft) : phase === "grace" ? t.bGrace(data.daysLeft) : phase === "readonly" ? t.bRO : phase === "paused" ? t.bPaused : "";
  const chipText = t.chips[phase](data.daysLeft);
  const greeting = `${t.hello[data.greetingIndex]}${data.firstName ? `, ${data.firstName}` : ""}`;

  return (
    <div className="kami-enter flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h1 className="text-2xl font-bold leading-8">{greeting}</h1>
          <p className="text-[15px] text-(--k-muted)">{data.roleText}</p>
        </div>
        <PendingLink href={`/b/${data.businessId}/subscription`} status={t.opening} iconAt="end" icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>}
          style={{ background: tone[0], color: tone[1] }} className={`flex min-h-11 items-center gap-2 rounded-full px-3.5 text-sm font-semibold ${focus}`}>
          <span aria-hidden="true" style={{ background: tone[2] }} className="h-2 w-2 rounded-full" />
          <span>{chipText}</span>
        </PendingLink>
      </div>

      {bannerText && (
        <div role="status" style={{ background: tone[0], color: tone[1] }} className="flex flex-wrap items-center gap-x-3 gap-y-2.5 rounded-[14px] px-4 py-3.5 text-[15px] font-semibold leading-[22px]">
          <span className="flex-1 basis-60">{bannerText}</span>
          {isOwner && phase !== "paused" && <PendingLink href={`/b/${data.businessId}/subscription`} status={t.opening} iconAt="end" className={`flex min-h-11 items-center gap-2 rounded-lg underline ${focus}`}>{t.seePlans}</PendingLink>}
        </div>
      )}

      <label className="flex h-12 items-center gap-2.5 rounded-xl border border-(--k-field) bg-(--k-card) px-3.5 focus-within:outline focus-within:outline-[3px] focus-within:outline-offset-2 focus-within:outline-[#00A8FF]">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0 text-(--k-muted)"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
        <span className="sr-only">{t.search}</span>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.search} className="h-full min-w-0 flex-1 bg-transparent text-base text-(--k-text) outline-none placeholder:text-(--k-muted)" />
      </label>

      {shown.length === 0 && (
        <div role="status" className="flex flex-col items-center gap-1 py-8 text-center">
          <span className="text-base font-bold">{data.apps.length === 0 ? t.noApps : t.noResults(q.trim())}</span>
          <span className="text-sm text-(--k-muted)">{data.apps.length === 0 ? t.noAppsSub : t.noResultsSub}</span>
        </div>
      )}

      {work.length > 0 && (
        <section aria-labelledby="apps-h" className="flex flex-col gap-3">
          <h2 id="apps-h" className="text-lg font-bold">{t.yourApps}</h2>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fill,minmax(200px,1fr))]">
            {work.map((a) => (
              <li key={a.key} className="flex">
                <PendingLink href={`/b/${data.businessId}/${a.key}`} status={t.opening}
                  icon={<span aria-hidden="true" style={iconBox(a.palette)} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px]"><Icon d={a.icon} /></span>}
                  pendingIcon={<span aria-hidden="true" style={iconBox(a.palette)} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px]"><Spinner /></span>}
                  className={`kami-card flex min-h-[132px] flex-1 flex-col items-start gap-2.5 rounded-[18px] border border-(--k-line2) bg-(--k-card) p-3.5 text-left ${focus}`}>
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-base font-bold">{nameOf(a)[0]}</span>
                    <span className="text-[13px] leading-[18px] text-(--k-muted)">{nameOf(a)[1]}</span>
                  </span>
                  {viewOnly && <span className="rounded-full bg-(--k-ro-bg) px-2 py-0.5 text-xs font-semibold text-(--k-ro-text)">{t.viewOnly}</span>}
                </PendingLink>
              </li>
            ))}
          </ul>
        </section>
      )}

      {admin.length > 0 && (
        <section aria-labelledby="admin-h" className="flex flex-col gap-3">
          <h2 id="admin-h" className="text-lg font-bold">{t.manage}</h2>
          <ul className="flex flex-col rounded-[18px] border border-(--k-line2) bg-(--k-card) px-3.5 sm:max-w-xl">
            {admin.map((a, i) => (
              <li key={a.key} className={i > 0 ? "border-t border-(--k-line2)" : ""}>
                <PendingLink href={`/b/${data.businessId}/${a.key}`} status={t.opening} iconAt="end"
                  icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0 text-(--k-muted)"><path d="M9 6l6 6-6 6" /></svg>}
                  className={`flex min-h-[68px] items-center gap-3 rounded-lg text-left ${focus}`}>
                  <span aria-hidden="true" style={iconBox(a.palette)} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px]"><Icon d={a.icon} /></span>
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="text-base font-bold">{nameOf(a)[0]}</span>
                    <span className="text-[13px] leading-[18px] text-(--k-muted)">{nameOf(a)[1]}</span>
                  </span>
                </PendingLink>
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="flex items-start gap-2 text-sm leading-5 text-(--k-muted)">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="mt-0.5 shrink-0"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8v.01" /></svg>
        <span>{isOwner ? t.footOwner : t.footOther}</span>
      </p>
    </div>
  );
}
