import type { ReactNode } from "react";
import { PendingIcon, PendingLink } from "@/components/pending-link";
import { SignOutButton } from "@/components/signout-button";
import { focus } from "@/components/kit/styles";
import type { MeStrings } from "../me-strings";
import { InstallRow } from "./install-row";

type Row = { icon: string; title: string; sub: string; href: string | null; tone: "blue" | "green" | "grey"; isNew?: boolean };

const TONE = { blue: "bg-(--k-tint) text-(--k-link)", green: "bg-(--k-ok-bg) text-(--k-ok-text)", grey: "bg-(--k-hover) text-(--k-muted)" };
const rowCls = "flex min-h-16 items-center gap-3 border-t border-(--k-line2) px-4 py-3 text-left";
const chev = <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0 text-(--k-muted)"><path d="M9 6l6 6-6 6" /></svg>;

function Icon({ d, tone }: { d: string; tone: Row["tone"] }) {
  return (
    <span aria-hidden="true" className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${TONE[tone]}`}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
    </span>
  );
}

function Body({ r, tag }: { r: Row; tag: ReactNode }) {
  return (
    <>
      <PendingIcon><Icon d={r.icon} tone={r.tone} /></PendingIcon>
      <span className="flex min-w-0 flex-1 flex-col"><span className="text-[15px] font-semibold">{r.title}</span><span className="text-[13px] text-(--k-muted)">{r.sub}</span></span>
      {tag}
      {chev}
    </>
  );
}

function List({ id, title, rows, t, last }: { id: string; title: string; rows: Row[]; t: MeStrings; last?: ReactNode }) {
  return (
    <section aria-labelledby={id} className="overflow-hidden rounded-[20px] border border-(--k-line2) bg-(--k-card)">
      <h2 id={id} className="px-4 pb-2 pt-4 text-[17px] font-bold">{title}</h2>
      {rows.map((r) => r.href ? (
        <PendingLink key={r.title} href={r.href} status={t.opening} className={`${rowCls} ${focus}`}>
          <Body r={r} tag={r.isNew ? <span className="inline-flex min-h-6 items-center rounded-full bg-[#22C55E] px-2.5 text-xs font-bold text-[#0F2A44]">{t.newTag}</span> : null} />
        </PendingLink>
      ) : (
        <div key={r.title} aria-disabled="true" className={`${rowCls} opacity-60`}>
          <Body r={r} tag={<span className="inline-flex min-h-6 items-center rounded-full bg-(--k-hover) px-2.5 text-xs font-bold text-(--k-muted)">{t.soonTag}</span>} />
        </div>
      ))}
      {last}
    </section>
  );
}

// Menu: who I am, my records, and account links. Only pages that exist are links; the rest show "Soon".
export function MenuView({ t, fullName, job, businessId }: { t: MeStrings; fullName: string; job: string; businessId: string }) {
  const me = `/b/${businessId}/me`;
  const initials = fullName.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("") || "?";
  const records: Row[] = [
    { icon: "M7 3v3 M17 3v3 M4 8h16v13H4z M8 14l3 3 5-6", title: t.mAtt, sub: t.mAttS, href: `${me}/menu/attendance`, tone: "blue" },
    { icon: "M3 7h18v12H3z M3 11h18 M7 15h3", title: t.mPay, sub: t.mPayS, href: `${me}/menu/payslips`, tone: "green" },
    { icon: "M4 6h16v12H4z M4 7l8 6 8-6", title: t.mLet, sub: t.mLetS, href: `${me}/rewards`, tone: "green" },
    { icon: "M5 20V11 M11 20V5 M17 20v-7 M3 20h18", title: t.mKpi, sub: t.mKpiS, href: `${me}/role/kpi`, tone: "blue" },
    { icon: "M7 3h7l5 5v13H7z M14 3v5h5 M10 13h6 M10 17h6", title: t.mJob, sub: job, href: `${me}/role`, tone: "blue" },
  ];
  const more: Row[] = [
    { icon: "M12 21a9 9 0 100-18 9 9 0 000 18z M9.5 9.5a2.5 2.5 0 115 0c0 1.5-2.5 2-2.5 4 M12 17h.01", title: t.mHelp, sub: t.mHelpS, href: null, tone: "grey" },
    { icon: "M4 21V8l8-5 8 5v13 M9 21v-6h6v6", title: t.mBiz, sub: t.mBizS, href: "/", tone: "grey" },
  ];
  return (
    <div className="mx-auto flex w-full max-w-[640px] flex-col gap-4">
      <h1 className="text-2xl font-bold">{t.mnT}</h1>
      <PendingLink href={`${me}/profile`} status={t.opening} className={`flex items-center gap-3.5 rounded-[20px] border border-(--k-line2) bg-(--k-card) p-4 ${focus}`}>
        <span aria-hidden="true" className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#22C55E] text-lg font-bold text-[#0F2A44]">{initials}</span>
        <div className="flex min-w-0 flex-1 flex-col"><span className="truncate text-lg font-bold">{fullName}</span><span className="truncate text-sm text-(--k-muted)">{job}</span></div>
        {chev}
      </PendingLink>
      <List id="rc" title={t.mnRec} rows={records} t={t} />
      <List id="ac" title={t.mnAcc} rows={more} t={t} last={
        <>
        <InstallRow title={t.instT} sub={t.instS} iosHint={t.instIos} className={rowCls} />
        <div className="border-t border-(--k-line2) px-4 py-3">
          <SignOutButton label={t.mOut} formClassName="flex" className={`min-h-12 w-full justify-center rounded-[14px] border border-(--k-danger) px-4 text-[15px] font-bold text-(--k-danger) ${focus}`} />
        </div>
        </>
      } />
      <p className="text-center text-xs text-(--k-muted)">{t.sample}</p>
    </div>
  );
}
