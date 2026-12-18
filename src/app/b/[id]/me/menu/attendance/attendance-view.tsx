"use client";

import { useMemo, useState } from "react";
import { BackLink } from "@/components/kit/back-link";
import { focus } from "@/components/kit/styles";
import { fill } from "@/lib/fill";
import type { MeStrings } from "../../me-strings";

// Sample attendance for 2026. Today is 17 December; that day has no clock-out yet.
const TODAY_M = 11, TODAY_D = 17;
type Kind = "ok" | "late" | "A" | "AL" | "SL" | "UL";
type Day = { kind: Kind; min: number; inT: string; outT: string; wd: number };

function monthDays(mo: number): { days: Record<number, Day>; dim: number; counts: Record<string, number>; work: number } {
  const dim = new Date(2026, mo + 1, 0).getDate(), last = mo === TODAY_M ? TODAY_D : dim;
  const days: Record<number, Day> = {};
  const counts = { on: 0, late: 0, leave: 0, abs: 0 };
  let work = 0;
  for (let d = 1; d <= last; d++) {
    const wd = new Date(2026, mo, d).getDay();
    if (wd === 0 || wd === 6) continue;
    work++;
    const k = (d * 7 + mo * 5) % 13;
    let kind: Kind = "ok", min = 0, inT = `07:5${(d * 3) % 10}`, outT = `17:0${(d * 7) % 10}`;
    if (mo === TODAY_M && d === TODAY_D) { inT = "07:58"; outT = ""; }
    else if (mo === 5 && d === 10) kind = "A";
    else if (mo === 3 && d === 14) kind = "UL";
    else if (k === 2) { kind = "late"; min = 5 + ((d * 5) % 25); inT = `08:${min < 10 ? "0" : ""}${min}`; outT = "17:10"; }
    else if (k === 5) kind = "AL";
    else if (k === 8 && d % 2 === 0) kind = "SL";
    if (kind === "ok") counts.on++; else if (kind === "late") counts.late++; else if (kind === "A") counts.abs++; else counts.leave++;
    days[d] = { kind, min, inT, outT, wd };
  }
  return { days, dim, counts, work };
}

const TAG: Record<string, string> = {
  A: "bg-(--k-ro-bg) text-(--k-danger)", AL: "bg-(--k-tint) text-(--k-link)", SL: "bg-(--k-ok-bg) text-(--k-ok-text)", UL: "bg-(--k-hover) text-(--k-muted)",
};
const card = "rounded-[20px] border border-(--k-line2) bg-(--k-card) p-4";

export function AttendanceView({ t, lang, businessId }: { t: MeStrings; lang: string; businessId: string }) {
  const [mo, setMo] = useState(TODAY_M);
  const [pick, setPick] = useState<number | null>(null);
  const [sheet, setSheet] = useState(false);
  const loc = lang === "km" ? "km-KH" : "en-GB";
  const { days, dim, counts, work } = useMemo(() => monthDays(mo), [mo]);
  const worked = Object.keys(days).map(Number);
  const sel = pick && days[pick] ? pick : worked[worked.length - 1];
  const x = days[sel];
  const fmt = (m: number, d: number, o: Intl.DateTimeFormatOptions) => new Date(Date.UTC(2026, m, d)).toLocaleDateString(loc, { ...o, timeZone: "UTC" });
  const monthLabel = fmt(mo, 1, { month: "long", year: "numeric" });
  const lead = (new Date(2026, mo, 1).getDay() + 6) % 7;
  const wk = [t.wd0, t.wd1, t.wd2, t.wd3, t.wd4, t.wd5, t.wd6];
  const codeText: Record<string, string> = { A: t.tagA, AL: t.tagAL, SL: t.tagSL, UL: t.tagUL };
  const isLeave = x.kind === "AL" || x.kind === "SL" || x.kind === "UL";
  const selLabel = fmt(mo, sel, { weekday: "short", day: "numeric", month: "short" });
  const status = x.kind === "ok" ? t.atPresent : x.kind === "late" ? fill(t.atLateN, { n: x.min }) : codeText[x.kind];
  const ago = (back: number, hm: string) => `${fmt(mo, sel - back, { day: "numeric", month: "short" })} · ${hm}`;
  const steps: [string, string][] = [[t.lvTlSent, ago(5, "09:12")], [t.lvTlSeen, ago(4, "10:03")], [t.lvTlAppr, ago(4, "14:40")]];
  const nav = "flex h-11 w-11 items-center justify-center rounded-xl border border-(--k-line) bg-(--k-card) disabled:opacity-40";
  const chevron = (d: string) => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
  const tiles = [[t.atOnTime, counts.on], [t.tagLate, counts.late], [t.atLeave, counts.leave], [t.atAbsent, counts.abs]] as const;

  return (
    <div className="mx-auto flex w-full max-w-[640px] flex-col gap-4">
      <BackLink href={`/b/${businessId}/me/menu`} label={t.atBack} status={t.opening} />
      <h1 className="text-2xl font-bold">{t.atT}</h1>

      <section aria-label={t.atT} className={`${card} flex flex-col gap-3.5 pt-3`}>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => { setMo(mo - 1); setPick(null); }} disabled={mo === 0} aria-label={t.atPrev} className={`${nav} ${focus}`}>{chevron("M15 6l-6 6 6 6")}</button>
          <h2 className="flex-1 text-center text-lg font-bold">{monthLabel}</h2>
          <button type="button" onClick={() => { setMo(mo + 1); setPick(null); }} disabled={mo === 11} aria-label={t.atNext} className={`${nav} ${focus}`}>{chevron("M9 6l6 6-6 6")}</button>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {tiles.map(([k, v]) => <div key={k} className="flex flex-col gap-0.5 rounded-[14px] bg-(--k-hover) px-3 py-2.5"><span className="text-xs text-(--k-muted)">{k}</span><span className="text-[22px] font-bold">{v}</span></div>)}
        </div>
      </section>

      <section className={`${card} flex flex-col gap-3`}>
        <h2 className="text-[17px] font-bold">{monthLabel}</h2>
        <div className="grid grid-cols-7 gap-1">{wk.map((w) => <span key={w} className="text-center text-[11px] font-semibold text-(--k-muted)">{w}</span>)}</div>
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: lead }, (_, i) => <span key={`l${i}`} className="min-h-[46px]" />)}
          {Array.from({ length: dim }, (_, i) => {
            const d = i + 1, v = days[d], on = d === sel && !!v, today = mo === TODAY_M && d === TODAY_D;
            const bg = !v || v.kind === "ok" ? "bg-(--k-card)" : v.kind === "late" ? "bg-(--k-warn-bg)" : TAG[v.kind].split(" ")[0];
            return (
              <button key={d} type="button" disabled={!v} onClick={() => setPick(d)} aria-label={fmt(mo, d, { day: "numeric", month: "short" })}
                className={`flex min-h-[46px] flex-col items-center justify-between rounded-[14px] border border-(--k-line2) px-0.5 pb-0.5 pt-[3px] ${bg} ${on ? "ring-2 ring-[#007AFF]" : ""} ${!v ? "opacity-50" : ""} ${focus}`}>
                <span className={today ? "inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#007AFF] text-[11px] font-bold text-white" : `inline-flex h-[18px] items-center text-[11px] font-semibold ${v ? "" : "text-(--k-muted)"}`}>{d}</span>
                {v?.kind === "ok" && <span aria-hidden="true" className="inline-flex h-5 items-center text-[#22C55E]"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5" /></svg></span>}
                {v?.kind === "late" && <span className="inline-flex h-5 items-center text-[15px] font-bold text-(--k-warn-text)">{v.min}</span>}
                {v && TAG[v.kind] && <span className={`inline-flex h-5 items-center text-sm font-bold ${TAG[v.kind].split(" ")[1]}`}>{v.kind}</span>}
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap gap-x-3.5 gap-y-2 text-xs text-(--k-muted)">
          <span className="inline-flex items-center gap-1.5"><span className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#22C55E] text-[10px] font-bold text-white">✓</span>{t.atPresent}</span>
          <span className="inline-flex items-center gap-1.5"><span className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-(--k-warn-bg) px-[5px] text-[10px] font-bold text-(--k-warn-text)">12</span>{t.atMin}</span>
          {(["A", "AL", "SL", "UL"] as const).map((k) => <span key={k} className="inline-flex items-center gap-1.5"><span className={`inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-[5px] text-[10px] font-bold ${TAG[k]}`}>{k}</span>{codeText[k]}</span>)}
        </div>
        <button type="button" onClick={() => isLeave && setSheet(true)} className={`flex items-center gap-2 rounded-[14px] bg-(--k-hover) px-3.5 py-3 text-left ${isLeave ? "cursor-pointer" : "cursor-default"} ${focus}`}>
          <span className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="text-[15px] font-bold">{selLabel}</span>
            <span className="text-sm text-(--k-muted)">{status}</span>
            {(x.kind === "ok" || x.kind === "late") && <span className="text-sm text-(--k-muted)">{t.atIn} {x.inT} · {t.atOut} {x.outT || "—"}</span>}
          </span>
          {isLeave && <span className="inline-flex items-center gap-1 whitespace-nowrap text-sm font-semibold text-(--k-link)">{t.lvDet}{chevron("M9 6l6 6-6 6")}</span>}
        </button>
      </section>
      <p className="text-center text-xs text-(--k-muted)">{t.sample}</p>

      {sheet && isLeave && (
        <div className="fixed inset-0 z-[60] flex flex-col items-center justify-end">
          <button type="button" onClick={() => setSheet(false)} aria-label={t.lvClose} className="absolute inset-0 cursor-default border-0 bg-black/45" />
          <div role="dialog" aria-label={t.lvDet} className="relative flex max-h-[88%] w-full max-w-[560px] flex-col gap-4 overflow-y-auto rounded-t-3xl bg-(--k-card) px-5 pb-6 pt-3 text-(--k-text) shadow-[0_-8px_32px_rgba(0,0,0,0.3)]">
            <span aria-hidden="true" className="h-[5px] w-10 self-center rounded-full bg-(--k-line)" />
            <div className="flex items-center gap-3">
              <div className="flex min-w-0 flex-1 flex-col gap-0.5"><h2 className="text-xl font-bold">{codeText[x.kind]}</h2><span className="text-sm text-(--k-muted)">{selLabel} · {t.atFullDay}</span></div>
              <span className="inline-flex min-h-6 items-center whitespace-nowrap rounded-full bg-(--k-ok-bg) px-2.5 text-xs font-bold text-(--k-ok-text)">{t.lvAppr}</span>
            </div>
            <div className="flex items-center gap-3 rounded-2xl bg-(--k-hover) p-3">
              <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0F2A44] text-sm font-bold text-white">CV</span>
              <div className="flex min-w-0 flex-1 flex-col"><span className="text-xs text-(--k-muted)">{t.lvApprBy}</span><span className="text-base font-bold">Chan Vicheka</span><span className="text-[13px] text-(--k-muted)">{t.lvMgrRole}</span></div>
            </div>
            <div className="flex flex-col gap-0.5">
              <h3 className="mb-2 text-[15px] font-bold">{t.lvTl}</h3>
              {steps.map(([text, when], i) => (
                <div key={text} className="flex gap-3">
                  <div className="flex w-5 shrink-0 flex-col items-center"><span className="box-border h-5 w-5 shrink-0 rounded-full bg-[#22C55E]" />{i < steps.length - 1 && <span className="mt-0.5 min-h-3.5 w-0.5 flex-1 bg-[#22C55E]" />}</div>
                  <div className="flex flex-col pb-3.5"><span className="text-[15px] font-semibold">{text}</span><span className="text-[13px] text-(--k-muted)">{when}</span></div>
                </div>
              ))}
            </div>
            <button type="button" onClick={() => setSheet(false)} className={`h-[52px] rounded-[14px] bg-[#0F2A44] text-[17px] font-bold text-white ${focus}`}>{t.lvClose}</button>
          </div>
        </div>
      )}
    </div>
  );
}
