import { BackLink } from "@/components/kit/back-link";
import { fill } from "@/lib/fill";
import type { MeStrings } from "../me-strings";

const card = "overflow-hidden rounded-[20px] border border-(--k-line2) bg-(--k-card)";

function Rows({ id, title, rows }: { id: string; title: string; rows: [string, string][] }) {
  return (
    <section aria-labelledby={id} className={card}>
      <h2 id={id} className="px-4 pb-2 pt-4 text-[17px] font-bold">{title}</h2>
      {rows.map(([k, v]) => (
        <div key={k} className="flex min-h-[52px] items-center gap-3 border-t border-(--k-line2) px-4 py-3">
          <span className="w-28 shrink-0 text-sm text-(--k-muted)">{k}</span>
          <span className="min-w-0 flex-1 break-words text-right text-[15px] font-semibold">{v || "—"}</span>
        </div>
      ))}
    </section>
  );
}

// My profile: read only. HR keeps these details, so the button to ask for a change is shown but turned off until that flow exists.
export function ProfileView({ t, lang, businessId, fullName, email, position, department, startDate, kamiId }: {
  t: MeStrings; lang: string; businessId: string; fullName: string; email: string; position: string; department: string; startDate: string; kamiId: string;
}) {
  const loc = lang === "km" ? "km-KH" : "en-GB";
  const initials = fullName.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("") || "?";
  const start = startDate ? new Date(startDate) : null;
  const long = start ? start.toLocaleDateString(loc, { month: "long", year: "numeric" }) : "";
  const full = start ? start.toLocaleDateString(loc, { day: "numeric", month: "short", year: "numeric" }) : "";
  const work: [string, string][] = [[t.pEmp, "E-0042"], [t.pPos, position || t.noPosition], [t.pDept, department], [t.pMgr, "Chan Vicheka"], [t.pType, t.pTypeV], [t.pHours, "08:00 - 17:00"], [t.pStart, full]];
  const contact: [string, string][] = [[t.pPhone, "+855 12 345 678"], [t.pEmail, email], [t.pId, kamiId], [t.pEmg, t.pEmgV]];
  return (
    <div className="mx-auto flex w-full max-w-[640px] flex-col gap-4">
      <BackLink href={`/b/${businessId}/me/menu`} label={t.pfBack} status={t.opening} />
      <h1 className="text-2xl font-bold">{t.pfT}</h1>
      <section aria-label={fullName} className={`${card} flex flex-col items-center gap-1.5 px-4 py-6 text-center`}>
        <span aria-hidden="true" className="flex h-[88px] w-[88px] items-center justify-center rounded-full bg-[#22C55E] text-[30px] font-bold text-[#0F2A44]">{initials}</span>
        <span className="mt-1.5 text-[22px] font-bold">{fullName}</span>
        <span className="text-[15px] text-(--k-muted)">{[position, department].filter(Boolean).join(" · ") || t.noPosition}</span>
        {long && <span className="mt-1 inline-flex min-h-7 items-center rounded-full bg-(--k-ok-bg) px-3 text-[13px] font-semibold text-(--k-ok-text)">{fill(t.pfSince, { date: long })}</span>}
      </section>
      <Rows id="wk" title={t.pfWork} rows={work} />
      <Rows id="ct" title={t.pfContact} rows={contact} />
      <section className="flex flex-col gap-3 rounded-[20px] bg-(--k-tint) p-4">
        <span className="text-sm leading-5">{t.pfNote}</span>
        <button type="button" disabled className="flex min-h-12 items-center justify-center gap-2 rounded-[14px] bg-[#0F2A44] text-base font-bold text-white opacity-50">{t.pfAsk}<span className="rounded-full bg-white/20 px-2 text-xs">{t.pfAskSoon}</span></button>
      </section>
      <p className="text-center text-xs text-(--k-muted)">{t.sample}</p>
    </div>
  );
}
