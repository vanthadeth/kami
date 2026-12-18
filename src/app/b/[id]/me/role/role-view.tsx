import { PendingLink } from "@/components/pending-link";
import type { MeStrings } from "../me-strings";

// Role page body: a server component with no state.
export function RoleView({ t, position, department, businessId }: { t: MeStrings; position: string; department: string; businessId: string }) {
  const facts: [string, string][] = [[t.fReports, "Chan Vicheka"], [t.fJoined, t.vJoined], [t.fShift, "08:00 to 17:00"], [t.fType, t.vType]];
  const kpis = [
    { name: t.k1, val: "$8.4k", of: "/ $9k", pct: 93, color: "#00A8FF", note: t.k1n },
    { name: t.k2, val: "12", of: "/ 10", pct: 120, color: "#22C55E", note: t.k2n },
    { name: t.k3, val: "95%", of: "/ 90%", pct: 100, color: "#22C55E", note: t.k3n },
    { name: t.k4, val: "100%", of: "/ 95%", pct: 100, color: "#22C55E", note: t.k4n },
  ];
  const duties = [t.d1, t.d2, t.d3, t.d4, t.d5];
  const card = "rounded-[20px] border border-(--k-line2) bg-(--k-card) p-4";

  return (
    <div className="mx-auto flex w-full max-w-[640px] flex-col gap-4 md:max-w-[960px]">
      <h1 className="text-2xl font-bold leading-tight md:text-3xl">{t.jobT}</h1>
      <section aria-labelledby="role" className={`${card} flex flex-col gap-3.5`}>
        <div className="flex items-center gap-3">
          <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] bg-[#0F2A44] text-white"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 3h7l5 5v13H7z M14 3v5h5 M10 13h6 M10 17h6" /></svg></span>
          <div className="flex min-w-0 flex-1 flex-col"><h2 id="role" className="text-[19px] font-bold">{position}</h2><span className="text-sm text-(--k-muted)">{department}</span></div>
        </div>
        <p className="text-[15px] leading-[22px]">{t.purpose}</p>
        <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4">
          {facts.map(([k, v]) => <div key={k} className="flex flex-col gap-0.5 rounded-[14px] bg-(--k-hover) px-3 py-2.5"><span className="text-xs text-(--k-muted)">{k}</span><span className="text-[15px] font-semibold">{v}</span></div>)}
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-2 md:items-start">
        <section aria-labelledby="kp" className={`${card} flex flex-col gap-4`}>
          <div className="flex items-center gap-2.5"><h2 id="kp" className="flex-1 text-[17px] font-bold">{t.kpiT}</h2><PendingLink href={`/b/${businessId}/me/role/kpi`} status={t.opening} className="flex min-h-11 items-center text-sm font-semibold text-(--k-link)">{t.kHist}</PendingLink></div>
          <div className="flex items-end gap-2.5"><span className="text-[40px] font-bold leading-none tracking-[-1px]">86</span><span className="pb-1 text-[15px] text-(--k-muted)">{t.kpiScore}</span></div>
          {kpis.map((k) => (
            <div key={k.name} className="flex flex-col gap-2">
              <div className="flex items-baseline gap-2"><span className="flex-1 text-[15px] font-semibold">{k.name}</span><span className="text-[15px] font-bold">{k.val}</span><span className="text-[13px] text-(--k-muted)">{k.of}</span></div>
              <div className="h-2.5 overflow-hidden rounded-full bg-(--k-ro-bg)"><div style={{ width: `${Math.min(k.pct, 100)}%`, background: k.color }} className="h-full rounded-full" /></div>
              <span className="text-xs text-(--k-muted)">{k.note}</span>
            </div>
          ))}
        </section>
        <section aria-labelledby="du" className={`${card} flex flex-col gap-1.5`}>
          <h2 id="du" className="mb-1.5 text-[17px] font-bold">{t.dutiesT}</h2>
          {duties.map((d) => (
            <div key={d} className="flex items-start gap-3 py-2">
              <span aria-hidden="true" className="mt-px flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-(--k-ok-bg) text-(--k-ok-text)"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5" /></svg></span>
              <span className="text-[15px] leading-[22px]">{d}</span>
            </div>
          ))}
        </section>
      </div>
      <p className="text-center text-xs text-(--k-muted)">{t.sample}</p>
    </div>
  );
}
