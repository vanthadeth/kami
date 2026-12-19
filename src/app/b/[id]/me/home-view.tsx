import { PendingLink } from "@/components/pending-link";
import { fill } from "@/lib/fill";
import type { MeStrings } from "./me-strings";

// Home: who you are, how you are doing, your leave and your rewards. Your leave balance is real; performance and rewards are still sample numbers.
const VALUES = [74, 78, 77, 82, 82, 86];
const TARGET = 80;
const W = 318, H = 112, colW = W / 6;
const yOf = (v: number) => 8 + ((90 - v) / 20) * 84;

type LeaveBal = { annual: { left: number; of: number }; sick: { left: number; of: number }; waiting: number };
const chip = "inline-flex min-h-6 items-center rounded-full bg-(--k-hover) px-2.5 text-xs font-semibold text-(--k-muted)";

export function HomeView({ t, firstName, fullName, job, businessId, leave }: { t: MeStrings; firstName: string; fullName: string; job: string; businessId: string; leave: LeaveBal }) {
  const pts = VALUES.map((v, i) => [Math.round((i + 0.5) * colW * 10) / 10, Math.round(yOf(v) * 10) / 10] as const);
  const line = pts.map((p, i) => `${i ? "L" : "M"}${p[0]} ${p[1]}`).join(" ");
  const area = `${line} L${pts[5][0]} 110 L${pts[0][0]} 110 Z`;
  const months = [t.m0, t.m1, t.m2, t.m3, t.m4, t.m5];
  const initials = (fullName || firstName).split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("") || "?";
  const leaves = [{ name: t.annual, ...leave.annual, color: "#00A8FF" }, { name: t.sick, ...leave.sick, color: "#22C55E" }];
  const rewards = [
    { title: t.r1, sub: t.r1s, icon: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z", cls: "bg-(--k-warn-bg) text-(--k-warn-text)", isNew: true },
    { title: t.r2, sub: t.r2s, icon: "M4 6h16v12H4z M4 7l8 6 8-6", cls: "bg-(--k-ok-bg) text-(--k-ok-text)", isNew: true },
    { title: t.r3, sub: t.r3s, icon: "M12 7v5l3 2 M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z", cls: "bg-(--k-tint) text-(--k-link)", isNew: false },
  ];
  const card = "rounded-[20px] border border-(--k-line2) bg-(--k-card)";

  return (
    <div className="mx-auto flex w-full max-w-[640px] flex-col gap-4 md:max-w-[960px]">
      <PendingLink href={`/b/${businessId}/me/profile`} status={t.opening} className="flex items-center gap-4 rounded-3xl bg-gradient-to-br from-[#0F2A44] to-[#1B6FA8] px-5 py-6 text-white shadow-[0_8px_24px_rgba(15,42,68,0.25)]">
        <span aria-hidden="true" className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-4 border-white/90 bg-[#22C55E] text-[28px] font-bold text-[#0F2A44]">{initials}</span>
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <h1 className="truncate text-2xl font-bold leading-tight">{fullName || firstName}</h1>
          <span className="text-[15px] opacity-90">{job}</span>
        </span>
      </PendingLink>

      <div className="grid gap-4 md:grid-cols-2">
        <section aria-labelledby="perf" className={`${card} flex flex-col gap-3 p-4`}>
          <div className="flex items-center gap-2.5"><h2 id="perf" className="flex-1 text-[17px] font-bold">{t.perfT}</h2><span className={chip}>{t.sampleChip}</span><PendingLink href={`/b/${businessId}/me/role/kpi`} status={t.opening} className="flex min-h-11 items-center text-sm font-semibold text-(--k-link)">{t.seeAll}</PendingLink></div>
          <div className="flex items-baseline gap-2"><span className="text-5xl font-bold leading-none">{VALUES[5]}</span><span className="text-[15px] text-(--k-muted)">{t.perfOf}</span></div>
          <span className="inline-flex w-fit min-h-6 items-center rounded-full bg-(--k-ok-bg) px-2.5 text-xs font-bold text-(--k-ok-text)">{fill(t.perfDelta, { n: VALUES[5] - VALUES[4] })}</span>
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={fill(t.perfAlt, { values: VALUES.join(", ") })} className="h-auto w-full">
            <line x1="0" x2={W} y1={yOf(TARGET)} y2={yOf(TARGET)} stroke="var(--k-line)" strokeDasharray="4 4" />
            <path d={area} fill="#00A8FF" opacity="0.12" />
            <path d={line} fill="none" stroke="#00A8FF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx={pts[5][0]} cy={pts[5][1]} r="5" fill="#00A8FF" stroke="var(--k-card)" strokeWidth="2" />
          </svg>
          <div className="grid grid-cols-6">{months.map((m, i) => <span key={m} className={`text-center text-xs ${i === 5 ? "font-bold text-(--k-text)" : "text-(--k-muted)"}`}>{m}</span>)}</div>
          <span className="text-[13px] text-(--k-muted)">{fill(t.perfTarget, { n: TARGET })}</span>
        </section>

        <div className="flex flex-col gap-4">
          <section aria-labelledby="lv" className={`${card} flex flex-col gap-3 p-4`}>
            <h2 id="lv" className="text-[17px] font-bold">{t.leaveT}</h2>
            {leaves.map((l) => (
              <div key={l.name} className="flex flex-col gap-1.5">
                <div className="flex items-baseline justify-between gap-2"><span className="text-[15px] font-semibold">{l.name}</span><span className="text-sm text-(--k-muted)"><b className="text-base text-(--k-text)">{l.left}</b> {fill(t.leaveOf, { n: l.of })}</span></div>
                <div className="h-2 overflow-hidden rounded-full bg-(--k-line2)"><div style={{ width: `${l.of > 0 ? Math.max(0, Math.min(100, (l.left / l.of) * 100)) : 0}%`, background: l.color }} className="h-full rounded-full" /></div>
              </div>
            ))}
            {leave.waiting > 0 && <span className="text-[13px] leading-[18px] text-(--k-muted)">{fill(t.lvNote, { n: leave.waiting })}</span>}
            <PendingLink href={`/b/${businessId}/me/leave`} status={t.opening} className="flex min-h-12 items-center justify-center rounded-[14px] bg-[#22C55E] text-[17px] font-bold text-[#0F2A44]">{t.leaveBtn}</PendingLink>
          </section>

          <section aria-labelledby="rw" className={`${card} overflow-hidden`}>
            <div className="flex items-center gap-2.5 px-4 pb-2 pt-4"><h2 id="rw" className="flex-1 text-[17px] font-bold">{t.rewT}</h2><span className={chip}>{t.sampleChip}</span><PendingLink href={`/b/${businessId}/me/rewards`} status={t.opening} className="flex min-h-11 items-center text-sm font-semibold text-(--k-link)">{t.seeAll}</PendingLink></div>
            {rewards.map((r) => (
              <PendingLink key={r.title} href={`/b/${businessId}/me/rewards`} status={t.opening} className="flex min-h-[60px] items-center gap-3 border-t border-(--k-line2) px-4 py-3">
                <span aria-hidden="true" className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${r.cls}`}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={r.icon} /></svg></span>
                <span className="flex min-w-0 flex-1 flex-col"><span className="text-[15px] font-semibold">{r.title}</span><span className="text-[13px] text-(--k-muted)">{r.sub}</span></span>
                {r.isNew && <span className="inline-flex min-h-6 items-center rounded-full bg-[#22C55E] px-2.5 text-xs font-bold text-[#0F2A44]">{t.newTag}</span>}
              </PendingLink>
            ))}
          </section>
        </div>
      </div>
    </div>
  );
}
