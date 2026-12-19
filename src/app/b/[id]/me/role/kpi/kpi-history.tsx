"use client";

import { useState } from "react";
import { BackLink } from "@/components/kit/back-link";
import { focus } from "@/components/kit/styles";
import { fill } from "@/lib/fill";
import type { MeStrings } from "../../me-strings";

type Row = { month: string; score: number; scoredOn: string | null };
type Props = { t: MeStrings; lang: string; businessId: string; year: number; thisYear: Row[]; lastYear: number[]; results: Record<string, { name: string; pct: number }[]> };
const W = 318;

export function KpiHistory({ t, lang, businessId, year, thisYear, lastYear, results }: Props) {
  const scored = thisYear.filter((r) => r.scoredOn);                 // months with a final score: these make the chart
  const inProgress = thisYear.find((r) => !r.scoredOn) ?? null;      // a month still being scored
  const lastIdx = scored.length ? Number(scored[scored.length - 1].month.slice(5, 7)) - 1 : 0;
  const cols = Math.max(lastIdx + 1, 2);
  const colW = W / cols;
  const SCORES = scored.map((r) => r.score);
  const lo = Math.min(70, ...SCORES), hi = Math.max(90, ...SCORES);
  const yOf = (v: number) => 8 + ((hi - Math.max(v, lo)) / (hi - lo)) * 84;
  const [open, setOpen] = useState<string | null>(scored.length ? scored[scored.length - 1].month : null);
  const loc = lang === "km" ? "km-KH" : "en-GB";
  const month = (m: number, style: "long" | "short") => new Date(Date.UTC(year, m, 1)).toLocaleDateString(loc, { month: style, timeZone: "UTC" });
  const monthOf = (iso: string) => Number(iso.slice(5, 7)) - 1;
  const dayText = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString(loc, { day: "numeric", month: "short", timeZone: "UTC" });
  const pts = scored.map((r) => [Math.round((monthOf(r.month) + 0.5) * colW * 10) / 10, Math.round(yOf(r.score) * 10) / 10] as const);
  const line = pts.map((p, i) => `${i ? "L" : "M"}${p[0]} ${p[1]}`).join(" ");
  const area = pts.length ? `${line} L${pts[pts.length - 1][0]} 110 L${pts[0][0]} 110 Z` : "";
  const last = pts[pts.length - 1];
  const card = "rounded-[20px] border border-(--k-line2) bg-(--k-card)";
  const rating = (v: number) => (v >= 85 ? t.kExc : v >= 75 ? t.kGreat : t.kGood);
  const rows = [...scored].reverse();
  const avg = lastYear.length ? Math.round(lastYear.reduce((n, v) => n + v, 0) / lastYear.length) : 0;

  return (
    <div className="mx-auto flex w-full max-w-[640px] flex-col gap-4 md:max-w-[960px]">
      <BackLink href={`/b/${businessId}/me/role`} label={t.kBack} status={t.opening} />
      <div className="flex flex-col gap-0.5"><h1 className="text-2xl font-bold leading-tight md:text-3xl">{t.kHistT}</h1><span className="text-[15px] text-(--k-muted)">{t.kHistSub}</span></div>
      {thisYear.length === 0 && lastYear.length === 0 && <p className="rounded-[20px] border border-(--k-line2) bg-(--k-card) p-4 text-[15px] text-(--k-muted)">{t.noKpi}</p>}

      <div className="grid gap-4 md:grid-cols-2 md:items-start">
        <div className="flex flex-col gap-4">
          <section aria-labelledby="ch" className={`${card} flex flex-col gap-3 p-4`}>
            <h2 id="ch" className="text-[17px] font-bold">{t.kChart}</h2>
            <div role="img" aria-label={fill(t.kAlt, { values: SCORES.join(", ") })}>
              <svg viewBox="0 0 318 110" width="100%" height="110" className="block overflow-visible" aria-hidden="true">
                <line x1="0" x2="318" y1={yOf(80)} y2={yOf(80)} stroke="var(--k-line)" strokeWidth="1.5" strokeDasharray="4 4" />
                <path d={area} fill="#00A8FF" fillOpacity="0.12" />
                <path d={line} fill="none" stroke="#00A8FF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                {last && <circle cx={last[0]} cy={last[1]} r="7" fill="#22C55E" stroke="var(--k-card)" strokeWidth="3" />}
              </svg>
              <div className="mt-1.5 grid" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>{Array.from({ length: cols }, (_, i) => <span key={i} className={`text-center text-[11px] ${i === lastIdx ? "font-bold text-(--k-text)" : "text-(--k-muted)"}`}>{month(i, "short")}</span>)}</div>
            </div>
          </section>
          {lastYear.length > 0 && <section aria-labelledby="ly" className={`${card} flex flex-col gap-3 p-4`}>
            <h2 id="ly" className="text-[17px] font-bold">{fill(t.kLast, { year: year - 1 })}</h2>
            <div className="grid grid-cols-3 gap-2">
              {[[t.kLow, String(Math.min(...lastYear))], [t.kBest, String(Math.max(...lastYear))], [t.kAvg, String(avg)]].map(([k, v]) => <div key={k} className="flex flex-col gap-0.5 rounded-[14px] bg-(--k-hover) px-3 py-2.5"><span className="text-xs text-(--k-muted)">{k}</span><span className="text-xl font-bold">{v}</span></div>)}
            </div>
          </section>}
        </div>

        <section aria-labelledby="ml" className={`${card} overflow-hidden`}>
          <h2 id="ml" className="px-4 pb-2 pt-4 text-[17px] font-bold">{t.kMonths}</h2>
          {inProgress && <div className="flex min-h-[60px] items-center gap-3 border-t border-(--k-line2) px-4 py-3">
            <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-(--k-ro-bg) text-(--k-ro-text)"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 7v5l3 2 M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z" /></svg></span>
            <span className="flex min-w-0 flex-1 flex-col"><span className="text-[15px] font-semibold">{month(monthOf(inProgress.month), "long")}</span><span className="text-[13px] text-(--k-muted)">{t.kInProgress}</span></span>
          </div>}
          {rows.map(({ month: mo, score, scoredOn }, idx) => {
            const i = monthOf(mo);
            const prev = idx < rows.length - 1 ? rows[idx + 1].score : null;
            const diff = prev === null ? 0 : score - prev;
            const on = open === mo;
            return (
              <div key={mo} className="border-t border-(--k-line2)">
                <button type="button" onClick={() => setOpen(on ? null : mo)} aria-expanded={on} className={`flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left ${focus}`}>
                  <span aria-hidden="true" className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-base font-bold ${score >= 85 ? "bg-(--k-ok-bg) text-(--k-ok-text)" : "bg-(--k-tint) text-(--k-link)"}`}>{score}</span>
                  <span className="flex min-w-0 flex-1 flex-col"><span className="text-[15px] font-semibold">{month(i, "long")}</span><span className="text-[13px] text-(--k-muted)">{rating(score)} · {fill(t.kScoredOn, { date: dayText(scoredOn ?? mo) })}</span></span>
                  {prev !== null && <span className={`inline-flex min-h-6 items-center rounded-full px-2.5 text-xs font-bold ${diff > 0 ? "bg-(--k-ok-bg) text-(--k-ok-text)" : "bg-(--k-ro-bg) text-(--k-ro-text)"}`}>{diff > 0 ? `+${diff}` : String(diff)}</span>}
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--k-muted)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ transform: `rotate(${on ? 180 : 0}deg)` }} className="shrink-0"><path d="M6 9l6 6 6-6" /></svg>
                </button>
                {on && (
                  <div className="flex flex-col gap-3 px-4 pb-4 pt-1">
                    {(results[mo] ?? []).map((r) => {
                      const p = r.pct;
                      return (
                      <div key={r.name} className="flex flex-col gap-1.5">
                        <div className="flex items-baseline gap-2"><span className="flex-1 text-sm font-semibold">{r.name}</span><span className="text-sm font-bold">{p}%</span></div>
                        <div className="h-2 overflow-hidden rounded-full bg-(--k-ro-bg)"><div style={{ width: `${Math.min(p, 100)}%`, background: p >= 100 ? "#22C55E" : "#00A8FF" }} className="h-full rounded-full" /></div>
                      </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </section>
      </div>
    </div>
  );
}
