"use client";

import { useMemo, useState } from "react";
import { BackLink } from "@/components/kit/back-link";
import { focus } from "@/components/kit/styles";
import { fill } from "@/lib/fill";
import type { MeStrings } from "../../me-strings";
import type { DayRow } from "../../clock/attendance-format";
import type { Req } from "../../leave/leave-format";

type Kind = "ok" | "late" | "A" | "AL" | "SL" | "UL";
type Day = { kind: Kind; min: number; inT: string; outT: string; wd: number; leave?: Req };
type Props = { t: MeStrings; lang: string; businessId: string; tz: string; today: string; start: string; att: DayRow[]; leave: Req[] };

const iso = (y: number, mo: number, d: number) => `${y}-${String(mo + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
const LEAVE_KIND: Record<string, Kind> = { annual: "AL", sick: "SL", unpaid: "UL" };

// Builds one month: a clocked-in day is Present or Late; otherwise approved leave, otherwise Absent. Weekends are skipped,
// days before you joined and days still to come are left out, and today only counts once you have clocked in.
function monthDays(y: number, mo: number, today: string, start: string, att: Map<string, DayRow>, leave: Req[]): { days: Record<number, Day>; dim: number; counts: Record<string, number> } {
  const dim = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate();
  const days: Record<number, Day> = {};
  const counts = { on: 0, late: 0, leave: 0, abs: 0 };
  for (let d = 1; d <= dim; d++) {
    const date = iso(y, mo, d);
    if (date > today || date < start) continue;
    const wd = new Date(Date.UTC(y, mo, d)).getUTCDay();
    const row = att.get(date);
    const lv = leave.find((r) => r.from <= date && r.to >= date);
    if (wd === 0 || wd === 6) { if (!row) continue; }
    if (row) {
      const late = row.late > 0;
      days[d] = { kind: late ? "late" : "ok", min: row.late, inT: row.inAt, outT: row.outAt, wd };
      if (late) counts.late++; else counts.on++;
    } else if (lv) {
      days[d] = { kind: LEAVE_KIND[lv.kind], min: 0, inT: "", outT: "", wd, leave: lv };
      counts.leave++;
    } else if (date < today) {
      days[d] = { kind: "A", min: 0, inT: "", outT: "", wd };
      counts.abs++;
    }
  }
  return { days, dim, counts };
}

const TAG: Record<string, string> = {
  A: "bg-(--k-ro-bg) text-(--k-danger)", AL: "bg-(--k-tint) text-(--k-link)", SL: "bg-(--k-ok-bg) text-(--k-ok-text)", UL: "bg-(--k-hover) text-(--k-muted)",
};
const card = "rounded-[20px] border border-(--k-line2) bg-(--k-card) p-4";

export function AttendanceView({ t, lang, businessId, tz, today, start, att, leave }: Props) {
  const Y = Number(today.slice(0, 4)), TODAY_M = Number(today.slice(5, 7)) - 1, TODAY_D = Number(today.slice(8, 10));
  const [mo, setMo] = useState(TODAY_M);
  const [pick, setPick] = useState<number | null>(null);
  const [sheet, setSheet] = useState(false);
  const loc = lang === "km" ? "km-KH" : "en-GB";
  const attMap = useMemo(() => new Map(att.map((r) => [r.date, r])), [att]);
  const { days, dim, counts } = useMemo(() => monthDays(Y, mo, today, start, attMap, leave), [Y, mo, today, start, attMap, leave]);
  const worked = Object.keys(days).map(Number);
  const sel = pick && days[pick] ? pick : worked[worked.length - 1];
  const x: Day | undefined = days[sel];
  const fmt = (m: number, d: number, o: Intl.DateTimeFormatOptions) => new Date(Date.UTC(Y, m, d)).toLocaleDateString(loc, { ...o, timeZone: "UTC" });
  const monthLabel = fmt(mo, 1, { month: "long", year: "numeric" });
  const lead = (new Date(Date.UTC(Y, mo, 1)).getUTCDay() + 6) % 7;
  const wk = [t.wd0, t.wd1, t.wd2, t.wd3, t.wd4, t.wd5, t.wd6];
  const codeText: Record<string, string> = { A: t.tagA, AL: t.tagAL, SL: t.tagSL, UL: t.tagUL };
  const isLeave = !!x && !!x.leave;
  const selLabel = x ? fmt(mo, sel, { weekday: "short", day: "numeric", month: "short" }) : "";
  const status = !x ? "" : x.kind === "ok" ? t.atPresent : x.kind === "late" ? fill(t.atLateN, { n: x.min }) : codeText[x.kind];
  const when = (at: string) => new Date(at).toLocaleString(loc, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: tz });
  const steps: [string, string][] = x?.leave ? [[t.lvTlSent, when(x.leave.sent)], [t.lvTlAppr, x.leave.decided ? when(x.leave.decided) : ""]] : [];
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
            const d = i + 1, v = days[d], on = d === sel && !!v, isToday = mo === TODAY_M && d === TODAY_D;
            const bg = !v || v.kind === "ok" ? "bg-(--k-card)" : v.kind === "late" ? "bg-(--k-warn-bg)" : TAG[v.kind].split(" ")[0];
            return (
              <button key={d} type="button" disabled={!v} onClick={() => setPick(d)} aria-label={fmt(mo, d, { day: "numeric", month: "short" })}
                className={`flex min-h-[46px] flex-col items-center justify-between rounded-[14px] border border-(--k-line2) px-0.5 pb-0.5 pt-[3px] ${bg} ${on ? "ring-2 ring-[#007AFF]" : ""} ${!v ? "opacity-50" : ""} ${focus}`}>
                <span className={isToday ? "inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#007AFF] text-[11px] font-bold text-white" : `inline-flex h-[18px] items-center text-[11px] font-semibold ${v ? "" : "text-(--k-muted)"}`}>{d}</span>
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
        {x ? <button type="button" onClick={() => isLeave && setSheet(true)} className={`flex items-center gap-2 rounded-[14px] bg-(--k-hover) px-3.5 py-3 text-left ${isLeave ? "cursor-pointer" : "cursor-default"} ${focus}`}>
          <span className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="text-[15px] font-bold">{selLabel}</span>
            <span className="text-sm text-(--k-muted)">{status}</span>
            {(x.kind === "ok" || x.kind === "late") && <span className="text-sm text-(--k-muted)">{t.atIn} {x.inT} · {t.atOut} {x.outT || "—"}</span>}
          </span>
          {isLeave && <span className="inline-flex items-center gap-1 whitespace-nowrap text-sm font-semibold text-(--k-link)">{t.lvDet}{chevron("M9 6l6 6-6 6")}</span>}
        </button> : <p className="rounded-[14px] bg-(--k-hover) px-3.5 py-3 text-sm text-(--k-muted)">{t.cNone}</p>}
      </section>

      {sheet && x?.leave && (
        <div className="fixed inset-0 z-[60] flex flex-col items-center justify-end">
          <button type="button" onClick={() => setSheet(false)} aria-label={t.lvClose} className="absolute inset-0 cursor-default border-0 bg-black/45" />
          <div role="dialog" aria-label={t.lvDet} className="relative flex max-h-[88%] w-full max-w-[560px] flex-col gap-4 overflow-y-auto rounded-t-3xl bg-(--k-card) px-5 pb-6 pt-3 text-(--k-text) shadow-[0_-8px_32px_rgba(0,0,0,0.3)]">
            <span aria-hidden="true" className="h-[5px] w-10 self-center rounded-full bg-(--k-line)" />
            <div className="flex items-center gap-3">
              <div className="flex min-w-0 flex-1 flex-col gap-0.5"><h2 className="text-xl font-bold">{codeText[x.kind]}</h2><span className="text-sm text-(--k-muted)">{selLabel} · {x.leave.part === "full" ? t.atFullDay : t.lvHalfD}</span></div>
              <span className="inline-flex min-h-6 items-center whitespace-nowrap rounded-full bg-(--k-ok-bg) px-2.5 text-xs font-bold text-(--k-ok-text)">{t.lvAppr}</span>
            </div>
            <div className="flex items-center gap-3 rounded-2xl bg-(--k-hover) p-3">
              <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0F2A44] text-white"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" /></svg></span>
              <div className="flex min-w-0 flex-1 flex-col"><span className="text-xs text-(--k-muted)">{t.lvDecBy}</span><span className="text-base font-bold">{t.lvOwner}</span><span className="text-[13px] text-(--k-muted)">{t.lvMgrRole}</span></div>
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
