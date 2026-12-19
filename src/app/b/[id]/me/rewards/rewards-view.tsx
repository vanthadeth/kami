"use client";

import { useState } from "react";
import { BackLink } from "@/components/kit/back-link";
import { focus } from "@/components/kit/styles";
import type { MeStrings } from "../me-strings";
import { readReward } from "./actions";

type Kind = "award" | "letter";
export type Reward = { id: string; kind: Kind; title: string; summary: string; body: string; from: string; date: string; isNew: boolean };

const STAR = "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z";
const MAIL = "M4 6h16v12H4z M4 7l8 6 8-6";
const look = (k: Kind) => (k === "letter" ? { icon: MAIL, cls: "bg-(--k-ok-bg) text-(--k-ok-text)" } : { icon: STAR, cls: "bg-(--k-warn-bg) text-(--k-warn-text)" });

export function RewardsView({ t, lang, businessId, initial }: { t: MeStrings; lang: string; businessId: string; initial: Reward[] }) {
  const [REWARDS, setRewards] = useState<Reward[]>(initial);
  const [tab, setTab] = useState<"all" | Kind>("all");
  const [open, setOpen] = useState<string | null>(null);
  const loc = lang === "km" ? "km-KH" : "en-GB";
  const text = (r: Reward, part: "" | "s" | "m") => (part === "" ? r.title : part === "s" ? r.summary : r.body);
  const openReward = (r: Reward) => {
    setOpen(r.id);
    if (!r.isNew) return;
    setRewards((list) => list.map((x) => (x.id === r.id ? { ...x, isNew: false } : x)));
    void readReward(r.id);
  };
  const dateOf = (r: Reward) => new Date(`${r.date}T00:00:00Z`).toLocaleDateString(loc, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  const tabs: ["all" | Kind, string, number][] = [["all", t.rwAll, REWARDS.length], ["award", t.rwAwards, REWARDS.filter((r) => r.kind === "award").length], ["letter", t.rwLetters, REWARDS.filter((r) => r.kind === "letter").length]];
  const shown = REWARDS.filter((r) => tab === "all" || r.kind === tab);
  const sel = REWARDS.find((r) => r.id === open);
  const icon = (r: Reward, size: string, ic: number) => (
    <span aria-hidden="true" className={`flex ${size} shrink-0 items-center justify-center rounded-[14px] ${look(r.kind).cls}`}><svg width={ic} height={ic} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={look(r.kind).icon} /></svg></span>
  );

  return (
    <div className="mx-auto flex w-full max-w-[640px] flex-col gap-4">
      <BackLink href={`/b/${businessId}/me`} label={t.rwBack} status={t.opening} />
      <h1 className="text-2xl font-bold">{t.rwT}</h1>

      <section aria-label={t.rwT} className="flex items-center gap-4 rounded-3xl bg-gradient-to-br from-[#0F2A44] to-[#1B6FA8] p-5 text-white shadow-[0_8px_24px_rgba(15,42,68,0.25)]">
        <span aria-hidden="true" className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[20px] bg-[#FEF3C7] text-[#92400E]"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={STAR} /></svg></span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5"><span className="text-[15px] opacity-85">{t.rwSum}</span><span className="text-4xl font-bold leading-10">{REWARDS.length}</span><span className="text-sm opacity-85">{t.rwSumSub}</span></span>
      </section>

      <div role="tablist" className="flex gap-1 rounded-[14px] bg-(--k-hover) p-1">
        {tabs.map(([id, label, n]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={`flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-[10px] text-sm font-semibold ${tab === id ? "bg-(--k-card) text-(--k-text) shadow-[0_1px_3px_rgba(0,0,0,0.15)]" : "text-(--k-muted)"} ${focus}`}>
            {label}<span className="text-xs font-bold text-(--k-muted)">{n}</span>
          </button>
        ))}
      </div>

      <div className="grid gap-3">
        {shown.map((r) => (
          <button key={r.id} type="button" onClick={() => openReward(r)} className={`flex min-h-[72px] items-center gap-3 rounded-[20px] border border-(--k-line2) bg-(--k-card) px-4 py-3 text-left ${focus}`}>
            {icon(r, "h-11 w-11", 22)}
            <span className="flex min-w-0 flex-1 flex-col"><span className="text-base font-semibold">{text(r, "")}</span><span className="text-[13px] text-(--k-muted)">{text(r, "s")}</span><span className="text-[13px] text-(--k-muted)">{dateOf(r)}</span></span>
            {r.isNew && <span className="inline-flex min-h-6 items-center rounded-full bg-[#22C55E] px-2.5 text-xs font-bold text-[#0F2A44]">{t.newTag}</span>}
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0 text-(--k-muted)"><path d="M9 6l6 6-6 6" /></svg>
          </button>
        ))}
      </div>
      {shown.length === 0 && <span className="py-6 text-center text-[15px] text-(--k-muted)">{t.rwNone}</span>}

      {sel && (
        <div className="fixed inset-0 z-[60] flex flex-col items-center justify-end">
          <button type="button" onClick={() => setOpen(null)} aria-label={t.lvClose} className="absolute inset-0 cursor-default border-0 bg-black/45" />
          <div role="dialog" aria-label={t.rwDet} className="relative flex max-h-[88%] w-full max-w-[560px] flex-col gap-4 overflow-y-auto rounded-t-3xl bg-(--k-card) px-5 pb-6 pt-3 text-(--k-text) shadow-[0_-8px_32px_rgba(0,0,0,0.3)]">
            <span aria-hidden="true" className="h-[5px] w-10 self-center rounded-full bg-(--k-line)" />
            <div className="flex items-center gap-3">
              {icon(sel, "h-12 w-12", 24)}
              <div className="flex min-w-0 flex-1 flex-col gap-0.5"><h2 className="text-xl font-bold">{text(sel, "")}</h2><span className="text-sm text-(--k-muted)">{text(sel, "s")} · {dateOf(sel)}</span></div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl bg-(--k-hover) p-3">
              <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0F2A44] text-sm font-bold text-white">{(sel.from || "?").split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase()}</span>
              <div className="flex min-w-0 flex-1 flex-col"><span className="text-xs text-(--k-muted)">{t.rwFrom}</span><span className="text-base font-bold">{sel.from || "—"}</span></div>
            </div>
            <div className="flex flex-col gap-1.5"><h3 className="text-[15px] font-bold">{t.rwMsg}</h3><p className="whitespace-pre-line text-base leading-6">{text(sel, "m")}</p></div>
            <button type="button" onClick={() => setOpen(null)} className={`h-[52px] rounded-[14px] bg-[#0F2A44] text-[17px] font-bold text-white ${focus}`}>{t.lvClose}</button>
          </div>
        </div>
      )}
    </div>
  );
}
