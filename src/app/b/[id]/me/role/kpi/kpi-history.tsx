"use client";

import { useState } from "react";
import { BackLink } from "@/components/kit/back-link";
import { focus } from "@/components/kit/styles";
import { fill } from "@/lib/fill";
import type { MeStrings } from "../../me-strings";

// Sample scores for January to November 2026, and each month's four KPI results (percent of target).
const SCORES = [70, 73, 71, 75, 74, 72, 74, 78, 77, 82, 86];
const RESULTS = [[80, 90, 85, 95], [85, 95, 90, 96], [82, 90, 88, 92], [88, 100, 90, 96], [86, 96, 92, 94], [88, 100, 95, 100], [90, 100, 100, 96], [100, 80, 100, 100], [92, 100, 96, 100], [96, 110, 100, 100], [93, 120, 100, 100]];
const W = 318, colW = W / 11;
const yOf = (v: number) => 8 + ((90 - Math.max(v, 70)) / 20) * 84;

export function KpiHistory({ t, lang, businessId }: { t: MeStrings; lang: string; businessId: string }) {
  const [open, setOpen] = useState(10);
  const loc = lang === "km" ? "km-KH" : "en-GB";
  const month = (i: number, style: "long" | "short") => new Date(Date.UTC(2026, i, 1)).toLocaleDateString(loc, { month: style, timeZone: "UTC" });
  const names = [t.k1, t.k2, t.k3, t.k4];
  const pts = SCORES.map((v, i) => [Math.round((i + 0.5) * colW * 10) / 10, Math.round(yOf(v) * 10) / 10] as const);
  const line = pts.map((p, i) => `${i ? "L" : "M"}${p[0]} ${p[1]}`).join(" ");
  const area = `${line} L${pts[10][0]} 110 L${pts[0][0]} 110 Z`;
  const card = "rounded-[20px] border border-(--k-line2) bg-(--k-card)";
  const rating = (v: number) => (v >= 85 ? t.kExc : v >= 75 ? t.kGreat : t.kGood);
  const rows = SCORES.map((score, i) => ({ score, i })).reverse();

  return (
    <div className="mx-auto flex w-full max-w-[640px] flex-col gap-4 md:max-w-[960px]">
      <BackLink href={`/b/${businessId}/me/role`} label={t.kBack} status={t.opening} />
      <div className="flex flex-col gap-0.5"><h1 className="text-2xl font-bold leading-tight md:text-3xl">{t.kHistT}</h1><span className="text-[15px] text-(--k-muted)">{t.kHistSub}</span></div>

      <div className="grid gap-4 md:grid-cols-2 md:items-start">
        <div className="flex flex-col gap-4">
          <section aria-labelledby="ch" className={`${card} flex flex-col gap-3 p-4`}>
            <h2 id="ch" className="text-[17px] font-bold">{t.kChart}</h2>
            <div role="img" aria-label={fill(t.kAlt, { values: SCORES.join(", ") })}>
              <svg viewBox="0 0 318 110" width="100%" height="110" className="block overflow-visible" aria-hidden="true">
                <line x1="0" x2="318" y1={yOf(80)} y2={yOf(80)} stroke="var(--k-line)" strokeWidth="1.5" strokeDasharray="4 4" />
                <path d={area} fill="#00A8FF" fillOpacity="0.12" />
                <path d={line} fill="none" stroke="#00A8FF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx={pts[10][0]} cy={pts[10][1]} r="7" fill="#22C55E" stroke="var(--k-card)" strokeWidth="3" />
              </svg>
              <div className="mt-1.5 grid grid-cols-11">{SCORES.map((_, i) => <span key={i} className={`text-center text-[11px] ${i === 10 ? "font-bold text-(--k-text)" : "text-(--k-muted)"}`}>{month(i, "short")}</span>)}</div>
            </div>
          </section>
          <section aria-labelledby="ly" className={`${card} flex flex-col gap-3 p-4`}>
            <h2 id="ly" className="text-[17px] font-bold">{t.kLast}</h2>
            <div className="grid grid-cols-3 gap-2">
              {[[t.kLow, "66"], [t.kBest, "84"], [t.kAvg, "75"]].map(([k, v]) => <div key={k} className="flex flex-col gap-0.5 rounded-[14px] bg-(--k-hover) px-3 py-2.5"><span className="text-xs text-(--k-muted)">{k}</span><span className="text-xl font-bold">{v}</span></div>)}
            </div>
          </section>
        </div>

        <section aria-labelledby="ml" className={`${card} overflow-hidden`}>
          <h2 id="ml" className="px-4 pb-2 pt-4 text-[17px] font-bold">{t.kMonths}</h2>
          <div className="flex min-h-[60px] items-center gap-3 border-t border-(--k-line2) px-4 py-3">
            <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-(--k-ro-bg) text-(--k-ro-text)"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 7v5l3 2 M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z" /></svg></span>
            <span className="flex min-w-0 flex-1 flex-col"><span className="text-[15px] font-semibold">{month(11, "long")}</span><span className="text-[13px] text-(--k-muted)">{t.kInProg}</span></span>
          </div>
          {rows.map(({ score, i }) => {
            const prev = i ? SCORES[i - 1] : null;
            const diff = prev === null ? 0 : score - prev;
            const on = open === i;
            return (
              <div key={i} className="border-t border-(--k-line2)">
                <button type="button" onClick={() => setOpen(on ? -1 : i)} aria-expanded={on} className={`flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left ${focus}`}>
                  <span aria-hidden="true" className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-base font-bold ${score >= 85 ? "bg-(--k-ok-bg) text-(--k-ok-text)" : "bg-(--k-tint) text-(--k-link)"}`}>{score}</span>
                  <span className="flex min-w-0 flex-1 flex-col"><span className="text-[15px] font-semibold">{month(i, "long")}</span><span className="text-[13px] text-(--k-muted)">{rating(score)} · {fill(t.kScored, { month: month(i, "short") })}</span></span>
                  {prev !== null && <span className={`inline-flex min-h-6 items-center rounded-full px-2.5 text-xs font-bold ${diff > 0 ? "bg-(--k-ok-bg) text-(--k-ok-text)" : "bg-(--k-ro-bg) text-(--k-ro-text)"}`}>{diff > 0 ? `+${diff}` : String(diff)}</span>}
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--k-muted)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ transform: `rotate(${on ? 180 : 0}deg)` }} className="shrink-0"><path d="M6 9l6 6 6-6" /></svg>
                </button>
                {on && (
                  <div className="flex flex-col gap-3 px-4 pb-4 pt-1">
                    {RESULTS[i].map((p, j) => (
                      <div key={names[j]} className="flex flex-col gap-1.5">
                        <div className="flex items-baseline gap-2"><span className="flex-1 text-sm font-semibold">{names[j]}</span><span className="text-sm font-bold">{p}%</span></div>
                        <div className="h-2 overflow-hidden rounded-full bg-(--k-ro-bg)"><div style={{ width: `${Math.min(p, 100)}%`, background: p >= 100 ? "#22C55E" : "#00A8FF" }} className="h-full rounded-full" /></div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </section>
      </div>
      <p className="text-center text-xs text-(--k-muted)">{t.sample}</p>
    </div>
  );
}
