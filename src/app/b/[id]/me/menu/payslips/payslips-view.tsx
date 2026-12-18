"use client";

import { useState } from "react";
import { BackLink } from "@/components/kit/back-link";
import { focus } from "@/components/kit/styles";
import { fill } from "@/lib/fill";
import type { MeStrings } from "../../me-strings";

type Slip = { id: number; y: number; m: number; basic: number; ach: number; allow: number; comm: number; bonus: number; gross: number; nssf: number; tax: number; ded: number; net: number };

// Sample payslips: January to November 2026 and July to December 2025. Amounts are US dollars.
function make(y: number, m: number): Slip {
  const basic = 600 + (y === 2026 ? 40 : 0), allow = 40, k = (m + (y === 2025 ? 5 : 0)) % 12;
  const comm = [80, 95, 60, 110, 90, 70, 100, 85, 120, 105, 130, 0][k], ach = [50, 60, 55, 70, 65, 60, 75, 70, 80, 85, 90, 0][k];
  const bonus = y === 2026 && m === 9 ? 50 : y === 2025 && m === 11 ? 100 : 0;
  const gross = basic + ach + allow + comm + bonus;
  const nssf = Math.round(gross * 2) / 100, tax = gross > 800 ? Math.round((gross - 800) * 5) / 100 : 0;
  return { id: y * 100 + m, y, m, basic, ach, allow, comm, bonus, gross, nssf, tax, ded: nssf + tax, net: gross - nssf - tax };
}
const SLIPS: Slip[] = [];
for (let m = 10; m >= 0; m--) SLIPS.push(make(2026, m));
for (let m = 11; m >= 6; m--) SLIPS.push(make(2025, m));

const card = "rounded-[20px] border border-(--k-line2) bg-(--k-card)";

export function PayslipsView({ t, lang, businessId, businessName }: { t: MeStrings; lang: string; businessId: string; businessName: string }) {
  const [year, setYear] = useState(2026);
  const [hide, setHide] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  const loc = lang === "km" ? "km-KH" : "en-GB";
  const money = (n: number) => (hide ? "••••" : `$${n.toFixed(2)}`);
  const minus = (n: number) => (hide || n <= 0 ? "" : "−") + money(n);
  const monthYear = (s: Slip) => new Date(Date.UTC(s.y, s.m, 1)).toLocaleDateString(loc, { month: "long", year: "numeric", timeZone: "UTC" });
  const paidOn = (s: Slip) => fill(t.psPaidOn, { date: new Date(Date.UTC(s.y, s.m, 28)).toLocaleDateString(loc, { day: "numeric", month: "short", timeZone: "UTC" }) });
  const latest = SLIPS[0], sel = SLIPS.find((s) => s.id === open);
  const rows = (s: Slip): [string, string][] => [[t.psBasic, money(s.basic)], [t.psAch, money(s.ach)], [t.psAllow, money(s.allow)], [t.psComm, money(s.comm)], [t.psBonus, money(s.bonus)]];
  const chev = <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0 text-(--k-muted)"><path d="M9 6l6 6-6 6" /></svg>;
  const line = "flex min-h-9 items-center justify-between gap-3 text-[15px]";
  const total = "mt-1 flex min-h-10 items-center justify-between gap-3 border-t border-(--k-line2) text-[15px] font-bold";

  return (
    <div className="mx-auto flex w-full max-w-[640px] flex-col gap-4">
      <BackLink href={`/b/${businessId}/me/menu`} label={t.psBack} status={t.opening} />
      <div className="flex items-center gap-3">
        <h1 className="flex-1 text-2xl font-bold">{t.psT}</h1>
        <button type="button" onClick={() => setHide(!hide)} aria-pressed={hide} aria-label={hide ? t.psShow : t.psHide} className={`flex min-h-11 items-center gap-2 rounded-xl bg-(--k-hover) px-3 text-sm font-semibold ${focus}`}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{hide ? <path d="M3 3l18 18 M10.6 6.1A9.6 9.6 0 0112 6c5 0 8.5 4.2 9.5 6-.4.8-1.3 2.1-2.7 3.3 M6.5 7.6C4.4 9 3 11 2.5 12c1 1.8 4.5 6 9.5 6 1.5 0 2.8-.4 4-1 M9.9 9.9a3 3 0 004.2 4.2" /> : <path d="M2.5 12C3.5 10.2 7 6 12 6s8.5 4.2 9.5 6c-1 1.8-4.5 6-9.5 6s-8.5-4.2-9.5-6z M12 15a3 3 0 100-6 3 3 0 000 6z" />}</svg>
          {hide ? t.psShow : t.psHide}
        </button>
      </div>

      <button type="button" onClick={() => setOpen(latest.id)} className={`flex items-center gap-4 rounded-3xl bg-gradient-to-br from-[#0F2A44] to-[#1B6FA8] p-5 text-left text-white shadow-[0_8px_24px_rgba(15,42,68,0.25)] ${focus}`}>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-sm opacity-85">{t.psLatest} · {monthYear(latest)}</span>
          <span className="mt-1.5 text-sm opacity-85">{t.psNet}</span>
          <span className="text-4xl font-bold leading-10">{money(latest.net)}</span>
          <span className="text-sm opacity-85">{paidOn(latest)}</span>
        </span>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
      </button>

      <div role="tablist" className="flex gap-1 rounded-[14px] bg-(--k-hover) p-1">
        {[2026, 2025].map((y) => (
          <button key={y} type="button" role="tab" aria-selected={year === y} onClick={() => setYear(y)} className={`flex min-h-11 flex-1 items-center justify-center rounded-[10px] text-sm font-semibold ${year === y ? "bg-(--k-card) text-(--k-text) shadow-[0_1px_3px_rgba(0,0,0,0.15)]" : "text-(--k-muted)"} ${focus}`}>{y}</button>
        ))}
      </div>

      <div className="grid gap-3">
        {SLIPS.filter((s) => s.y === year).map((s) => (
          <button key={s.id} type="button" onClick={() => setOpen(s.id)} className={`flex min-h-[72px] items-center gap-3 px-4 py-3 text-left ${card} ${focus}`}>
            <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-(--k-ok-bg) text-(--k-ok-text)"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z M9 8h6 M9 12h6" /></svg></span>
            <span className="flex min-w-0 flex-1 flex-col"><span className="text-base font-semibold">{monthYear(s)}</span><span className="text-[13px] text-(--k-muted)">{paidOn(s)}</span></span>
            {s.id === latest.id && <span className="inline-flex min-h-6 items-center rounded-full bg-[#22C55E] px-2.5 text-xs font-bold text-[#0F2A44]">{t.newTag}</span>}
            <span className="text-base font-bold">{money(s.net)}</span>
            {chev}
          </button>
        ))}
      </div>
      <p className="text-[13px] leading-[18px] text-(--k-muted)">{t.psNote} {t.sample}</p>

      {sel && (
        <div className="fixed inset-0 z-[60] flex flex-col items-center justify-end">
          <button type="button" onClick={() => setOpen(null)} aria-label={t.lvClose} className="absolute inset-0 cursor-default border-0 bg-black/45" />
          <div role="dialog" aria-label={t.psDet} className="relative flex max-h-[90%] w-full max-w-[560px] flex-col gap-4 overflow-y-auto rounded-t-3xl bg-(--k-card) px-5 pb-6 pt-3 text-(--k-text) shadow-[0_-8px_32px_rgba(0,0,0,0.3)]">
            <span aria-hidden="true" className="h-[5px] w-10 self-center rounded-full bg-(--k-line)" />
            <div className="flex items-center gap-3">
              <div className="flex min-w-0 flex-1 flex-col gap-0.5"><h2 className="text-xl font-bold">{monthYear(sel)}</h2><span className="text-sm text-(--k-muted)">{paidOn(sel)} · {t.psTransfer}</span></div>
              <span className="inline-flex min-h-6 items-center rounded-full bg-(--k-ok-bg) px-2.5 text-xs font-bold text-(--k-ok-text)">{t.psPaid}</span>
            </div>
            <div className="flex flex-col rounded-2xl bg-(--k-hover) px-4 py-3.5"><span className="text-[13px] text-(--k-muted)">{t.psNet}</span><span className="text-[32px] font-bold leading-[38px]">{money(sel.net)}</span></div>
            <div className="flex flex-col gap-0.5">
              <h3 className="mb-1.5 text-[15px] font-bold">{t.psEarn}</h3>
              {rows(sel).map(([k, v]) => <div key={k} className={line}><span className="text-(--k-muted)">{k}</span><span className="font-semibold">{v}</span></div>)}
              <div className={total}><span>{t.psGross}</span><span>{money(sel.gross)}</span></div>
            </div>
            <div className="flex flex-col gap-0.5">
              <h3 className="mb-1.5 text-[15px] font-bold">{t.psDed}</h3>
              <div className={line}><span className="text-(--k-muted)">{t.psNssf}</span><span className="font-semibold">{minus(sel.nssf)}</span></div>
              {sel.tax > 0 && <div className={line}><span className="text-(--k-muted)">{t.psTax}</span><span className="font-semibold">{minus(sel.tax)}</span></div>}
              <div className={total}><span>{t.psDedTot}</span><span>{minus(sel.ded)}</span></div>
            </div>
            <span className="text-[13px] text-(--k-muted)">{fill(t.psIssued, { name: businessName })}</span>
            <div className="flex gap-2">
              <button type="button" disabled className="h-[52px] flex-1 rounded-[14px] border border-(--k-line) bg-(--k-card) text-base font-bold opacity-50">{t.psDl}</button>
              <button type="button" onClick={() => setOpen(null)} className={`h-[52px] flex-1 rounded-[14px] bg-[#0F2A44] text-[17px] font-bold text-white ${focus}`}>{t.lvClose}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
