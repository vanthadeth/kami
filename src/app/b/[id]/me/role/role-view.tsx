import { PendingLink } from "@/components/pending-link";
import type { MeStrings } from "../me-strings";

import { fill } from "@/lib/fill";
import { fmtValue, pctOf, type KpiItem } from "./kpi/kpi-format";

type Latest = { month: string; score: number; scoredOn: string; items: KpiItem[] };
type Props = {
  t: MeStrings; lang: string; businessId: string; position: string; department: string; purpose: string; duties: string[];
  reportsTo: string; employmentType: string; joined: string; shift: string; latest: Latest | null;
};

// Role page body: a server component with no state.
export function RoleView({ t, lang, businessId, position, department, purpose, duties, reportsTo, employmentType, joined, shift, latest }: Props) {
  const dash = "—";
  const facts: [string, string][] = [[t.fReports, reportsTo || dash], [t.fJoined, joined || dash], [t.fShift, shift], [t.fType, employmentType || dash]];
  const loc = lang === "km" ? "km-KH" : "en-GB";
  const monthName = latest ? new Date(`${latest.month}T00:00:00Z`).toLocaleDateString(loc, { month: "long", timeZone: "UTC" }) : "";
  const scoredOn = latest ? new Date(`${latest.scoredOn}T00:00:00Z`).toLocaleDateString(loc, { day: "numeric", month: "short", timeZone: "UTC" }) : "";
  const kpis = (latest?.items ?? []).map((i) => ({ name: i.name, val: fmtValue(i.actual, i.unit), of: `/ ${fmtValue(i.target, i.unit)}`, pct: pctOf(i), color: pctOf(i) >= 100 ? "#22C55E" : "#00A8FF", note: i.note }));
  const card = "rounded-[20px] border border-(--k-line2) bg-(--k-card) p-4";

  return (
    <div className="mx-auto flex w-full max-w-[640px] flex-col gap-4 md:max-w-[960px]">
      <h1 className="text-2xl font-bold leading-tight md:text-3xl">{t.jobT}</h1>
      <section aria-labelledby="role" className={`${card} flex flex-col gap-3.5`}>
        <div className="flex items-center gap-3">
          <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] bg-[#0F2A44] text-white"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 3h7l5 5v13H7z M14 3v5h5 M10 13h6 M10 17h6" /></svg></span>
          <div className="flex min-w-0 flex-1 flex-col"><h2 id="role" className="text-[19px] font-bold">{position}</h2>{department && <span className="text-sm text-(--k-muted)">{department}</span>}</div>
        </div>
        {purpose && <p className="text-[15px] leading-[22px]">{purpose}</p>}
        <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4">
          {facts.map(([k, v]) => <div key={k} className="flex flex-col gap-0.5 rounded-[14px] bg-(--k-hover) px-3 py-2.5"><span className="text-xs text-(--k-muted)">{k}</span><span className="text-[15px] font-semibold">{v}</span></div>)}
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-2 md:items-start">
        <section aria-labelledby="kp" className={`${card} flex flex-col gap-4`}>
          <div className="flex items-center gap-2.5"><h2 id="kp" className="flex-1 text-[17px] font-bold">{t.kpiT}</h2>{latest && <PendingLink href={`/b/${businessId}/me/role/kpi`} status={t.opening} className="flex min-h-11 items-center text-sm font-semibold text-(--k-link)">{t.kHist}</PendingLink>}</div>
          {!latest && <span className="text-[15px] text-(--k-muted)">{t.noKpi}</span>}
          {latest && <div className="flex items-end gap-2.5"><span className="text-[40px] font-bold leading-none tracking-[-1px]">{latest.score}</span><span className="pb-1 text-[15px] text-(--k-muted)">{fill(t.kpiScoreOn, { month: monthName, date: scoredOn })}</span></div>}
          {kpis.map((k) => (
            <div key={k.name} className="flex flex-col gap-2">
              <div className="flex items-baseline gap-2"><span className="flex-1 text-[15px] font-semibold">{k.name}</span><span className="text-[15px] font-bold">{k.val}</span><span className="text-[13px] text-(--k-muted)">{k.of}</span></div>
              <div className="h-2.5 overflow-hidden rounded-full bg-(--k-ro-bg)"><div style={{ width: `${Math.min(k.pct, 100)}%`, background: k.color }} className="h-full rounded-full" /></div>
              {k.note && <span className="text-xs text-(--k-muted)">{k.note}</span>}
            </div>
          ))}
        </section>
        <section aria-labelledby="du" className={`${card} flex flex-col gap-1.5`}>
          <h2 id="du" className="mb-1.5 text-[17px] font-bold">{t.dutiesT}</h2>
          {duties.length === 0 && <span className="text-[15px] text-(--k-muted)">{t.noDuties}</span>}
          {duties.map((d) => (
            <div key={d} className="flex items-start gap-3 py-2">
              <span aria-hidden="true" className="mt-px flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-(--k-ok-bg) text-(--k-ok-text)"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5" /></svg></span>
              <span className="text-[15px] leading-[22px]">{d}</span>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
