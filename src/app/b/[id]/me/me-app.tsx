"use client";

import { useState } from "react";
import { PendingLink } from "@/components/pending-link";
import { fill } from "@/lib/fill";
import type { MeStrings } from "./me-strings";

// The Me app screens. For now they run on sample data kept in this page: nothing is saved.
// The database comes after the screens are approved.

const SECTIONS = ["home", "attendance", "leave", "jd", "kpis", "letters", "payslips"] as const;
type Section = (typeof SECTIONS)[number];

const ICONS: Record<Section, string> = {
  home: "M3 11l9-7 9 7 M5 10v10h14V10 M10 20v-6h4v6",
  attendance: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 7v5l3 2",
  leave: "M4 5h16v15H4z M4 9h16 M8 3v4 M16 3v4 M9 14l2 2 4-4",
  jd: "M7 3h7l5 5v13H7z M14 3v5h5 M10 13h6 M10 17h6",
  kpis: "M4 20V12 M10 20V6 M16 20v-9 M22 20H2",
  letters: "M3 6h18v12H3z M3 7l9 6 9-6",
  payslips: "M3 6h18v12H3z M3 10h18 M7 15h4",
};

// Phones show five sections in the bottom bar; My JD and Letters open from Home.
const PHONE_TABS: Section[] = ["home", "attendance", "leave", "kpis", "payslips"];

const focus = "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#00A8FF]";

function Icon({ d, size = 20 }: { d: string; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
}

// Sample attendance for December 2026 (newest first). kind: ok | late | noout | leave
type Kind = "ok" | "late" | "noout" | "leave";
const SAMPLE: { day: number; in: string; out: string; kind: Kind }[] = [
  { day: 14, in: "08:06", out: "17:12", kind: "late" }, { day: 11, in: "", out: "", kind: "leave" }, { day: 10, in: "", out: "", kind: "leave" },
  { day: 9, in: "07:50", out: "", kind: "noout" }, { day: 8, in: "07:57", out: "17:03", kind: "ok" }, { day: 7, in: "07:55", out: "17:10", kind: "ok" },
  { day: 4, in: "07:49", out: "17:01", kind: "ok" }, { day: 3, in: "08:14", out: "17:20", kind: "late" }, { day: 2, in: "07:58", out: "17:02", kind: "ok" }, { day: 1, in: "07:52", out: "17:05", kind: "ok" },
];
const WORK_START = "08:00", WORK_END = "17:00";
const toMin = (x: string) => { const [h, m] = x.split(":").map(Number); return h * 60 + m; };
const hours = (a: string, b: string) => { const m = toMin(b) - toMin(a) - 60; return `${Math.floor(m / 60)}h ${m % 60}m`; };   // minus one hour for lunch
const weekday = (d: number, lang: string) => new Date(Date.UTC(2026, 11, d)).toLocaleDateString(lang === "km" ? "km-KH" : "en-GB", { weekday: "short", timeZone: "UTC" });

type Props = { t: MeStrings; lang: string; businessId: string; firstName: string; fullName: string; job: string; businessName: string };

export function MeApp({ t, lang, businessId, firstName, fullName, job, businessName }: Props) {
  const [tab, setTab] = useState<Section>("home");
  const [inAt, setInAt] = useState("");
  const [outAt, setOutAt] = useState("");
  const [fixOpen, setFixOpen] = useState(false);
  const [fixSent, setFixSent] = useState(false);
  const [fixTime, setFixTime] = useState("17:00");
  const [fixReason, setFixReason] = useState("");
  const [toast, setToast] = useState("");

  const say = (m: string) => { setToast(m); setTimeout(() => setToast(""), 3200); };
  const now = () => { const d = new Date(); return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`; };

  const label: Record<Section, string> = { home: t.home, attendance: t.attendance, leave: t.leave, jd: t.jd, kpis: t.kpis, letters: t.letters, payslips: t.payslips };
  const short: Record<Section, string> = { ...label, attendance: t.attendanceShort, kpis: t.kpisShort, payslips: t.payslipsShort };
  const desc: Record<Section, string> = { home: "", attendance: t.attendanceDesc, leave: t.leaveDesc, jd: t.jdDesc, kpis: t.kpisDesc, letters: t.lettersDesc, payslips: t.payslipsDesc };
  const initial = (firstName[0] ?? "?").toUpperCase();
  const phoneOn = (s: Section) => s === tab || (s === "home" && (tab === "jd" || tab === "letters"));

  // Today's check-in state
  const state: "none" | "in" | "out" = !inAt ? "none" : !outAt ? "in" : "out";
  const lateMin = inAt ? Math.max(0, toMin(inAt) - toMin(WORK_START)) : 0;
  const doCheck = () => {
    if (state === "none") { const n = now(); setInAt(n); say(fill(t.checkedInToast, { time: n })); }
    else if (state === "in") { const n = now(); setOutAt(n); say(fill(t.checkedOutToast, { time: n })); }
  };
  const todayMain = state === "none" ? t.notIn : state === "in" ? fill(t.inAt, { time: inAt }) : fill(t.worked, { hours: toMin(outAt) > toMin(inAt) + 60 ? hours(inAt, outAt) : "0h 0m" });
  const todaySub = state === "none" ? fill(t.workStarts, { time: WORK_START }) : state === "in" ? `${lateMin > 0 ? fill(t.late, { m: lateMin }) : t.onTime} · ${t.location}` : `${fill(t.inAt, { time: inAt })} · ${fill(t.outAt, { time: outAt })}`;
  const dot = state === "in" ? "#22C55E" : state === "out" ? "var(--k-muted)" : "#F59E0B";

  const todayCard = (
    <section className="flex flex-col gap-4 rounded-[18px] border border-(--k-line2) bg-(--k-card) p-[18px] md:flex-row md:items-center md:gap-5">
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <span className="text-[13px] font-semibold text-(--k-muted)">{t.today}</span>
        <div className="flex items-center gap-2.5"><span aria-hidden="true" style={{ background: dot }} className="h-3 w-3 shrink-0 rounded-full" /><span className="text-xl font-bold">{todayMain}</span></div>
        <span className="text-sm text-(--k-muted)">{todaySub}</span>
      </div>
      <button type="button" onClick={doCheck} disabled={state === "out"}
        className={`flex min-h-14 w-full items-center justify-center gap-2.5 rounded-[14px] px-6 text-[17px] font-bold md:w-auto md:min-w-[220px] ${focus} ${state === "none" ? "bg-[#15803D] text-white" : state === "in" ? "bg-(--k-btn) text-(--k-btn-text)" : "cursor-default border border-(--k-line) bg-(--k-hover) text-(--k-muted)"}`}>
        <Icon d={ICONS.attendance} size={22} />{state === "none" ? t.checkIn : state === "in" ? t.checkOut : t.doneDay}
      </button>
    </section>
  );

  // Attendance list
  const rows = [{ day: 15, in: inAt, out: outAt, kind: "today" as const }, ...SAMPLE.map((r) => ({ ...r }))];
  const nLate = SAMPLE.filter((r) => r.kind === "late").length + (lateMin > 0 ? 1 : 0);
  const stats: [number, string][] = [[SAMPLE.filter((r) => r.kind !== "leave").length + (inAt ? 1 : 0), t.statPresent], [nLate, t.statLate], [2, t.statLeave], [fixSent ? 0 : 1, t.statFix]];
  const tagOf = (kind: string, inT: string): [string, string] | null => {
    if (kind === "late") return [fill(t.late, { m: toMin(inT) - toMin(WORK_START) }), "bg-(--k-warn-bg) text-(--k-warn-text)"];
    if (kind === "noout") return fixSent ? [t.tagFixWait, "bg-(--k-tint) text-(--k-link)"] : [t.tagMissed, "bg-(--k-hover) text-(--k-danger)"];
    if (kind === "leave") return [t.tagLeave, "bg-(--k-tint) text-(--k-link)"];
    if (kind === "today") return [t.tagToday, "bg-(--k-tint) text-(--k-link)"];
    return null;
  };
  const fixOk = fixTime !== "" && fixReason.trim() !== "";

  const attendance = (
    <>
      {todayCard}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2"><h2 className="text-lg font-bold">{t.month}</h2><span className="text-[13px] text-(--k-muted)">{fill(t.workHours, { from: WORK_START, to: WORK_END })}</span></div>
        <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4 md:gap-3.5">
          {stats.map(([n, l]) => (
            <div key={l} className="flex flex-col gap-0.5 rounded-[14px] border border-(--k-line2) bg-(--k-card) p-3"><span className="text-[22px] font-bold">{n}</span><span className="text-[13px] text-(--k-muted)">{l}</span></div>
          ))}
        </div>
        <div className="overflow-hidden rounded-2xl border border-(--k-line2) bg-(--k-card)">
          <div className="hidden grid-cols-[150px_100px_100px_90px_minmax(0,1fr)] gap-3 border-b border-(--k-line2) px-4 py-2.5 text-xs font-semibold text-(--k-muted) md:grid">
            <span>{t.colDay}</span><span>{t.colIn}</span><span>{t.colOut}</span><span>{t.colHours}</span><span>{t.colNotes}</span>
          </div>
          {rows.map((r) => {
            const tag = tagOf(r.kind, r.in);
            const canFix = r.kind === "noout" && !fixSent && !fixOpen;
            const hrs = r.in && r.out ? hours(r.in, r.out) : "–";
            return (
              <div key={r.day} className="border-b border-(--k-line2) last:border-b-0">
                <div className="flex min-h-11 items-center justify-between gap-2.5 px-4 py-3 md:grid md:grid-cols-[150px_100px_100px_90px_minmax(0,1fr)] md:justify-normal md:gap-3 md:py-2.5">
                  <span className="flex flex-col gap-0.5">
                    <span className="text-[15px] font-semibold">{weekday(r.day, lang)} {r.day}</span>
                    <span className="text-[13px] text-(--k-muted) md:hidden">{r.in || "–"} → {r.out || "–"}{r.in && r.out ? ` · ${hrs}` : ""}</span>
                  </span>
                  <span className="hidden text-[15px] md:block">{r.in || "–"}</span><span className="hidden text-[15px] md:block">{r.out || "–"}</span><span className="hidden text-[15px] md:block">{hrs}</span>
                  <span className="flex flex-wrap items-center justify-end gap-2 md:justify-start">
                    {tag && <span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${tag[1]}`}>{tag[0]}</span>}
                    {canFix && <button type="button" onClick={() => setFixOpen(true)} className={`h-9 rounded-[10px] border border-(--k-field) bg-(--k-card) px-3.5 text-sm font-semibold ${focus}`}>{t.fix}</button>}
                  </span>
                </div>
                {r.kind === "noout" && fixOpen && (
                  <div className="flex flex-col gap-2.5 px-4 pb-4">
                    <span className="text-sm text-(--k-muted)">{t.fixIntro}</span>
                    <div className="flex flex-wrap items-end gap-2.5">
                      <label className="flex flex-col gap-1 text-[13px] font-semibold">{t.fixTime}
                        <input type="time" value={fixTime} onChange={(e) => setFixTime(e.target.value)} className={`h-11 rounded-[10px] border border-(--k-field) bg-(--k-card) px-2.5 text-[15px] ${focus}`} /></label>
                      <label className="flex min-w-[180px] flex-1 flex-col gap-1 text-[13px] font-semibold">{t.fixReason}
                        <input type="text" value={fixReason} onChange={(e) => setFixReason(e.target.value)} placeholder={t.fixPlaceholder} className={`h-11 rounded-[10px] border border-(--k-field) bg-(--k-card) px-3 text-[15px] ${focus}`} /></label>
                    </div>
                    <div className="flex gap-2">
                      <button type="button" disabled={!fixOk} onClick={() => { setFixOpen(false); setFixSent(true); say(t.fixSent); }}
                        className={`h-11 rounded-xl px-4 text-[15px] font-semibold ${focus} ${fixOk ? "bg-(--k-btn) text-(--k-btn-text)" : "cursor-not-allowed bg-(--k-line) text-(--k-muted)"}`}>{t.fixSend}</button>
                      <button type="button" onClick={() => setFixOpen(false)} className={`h-11 rounded-xl border border-(--k-field) bg-(--k-card) px-4 text-[15px] font-semibold ${focus}`}>{t.cancel}</button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </>
  );

  const tiles = (
    <ul className="grid grid-cols-2 gap-2.5 md:grid-cols-4 md:gap-3.5">
      {([
        ["leave", t.leaveLeftLabel, "9.5", t.daysThisYear],
        ["kpis", t.kpiLabel, "89%", t.kpiSub],
        ["payslips", t.lastPay, "$633.10", t.lastPaySub],
        ["jd", t.myJob, job.split(" · ")[0], t.readJd],
        ["letters", t.letters, "3", fill(t.lettersNew, { n: 1 })],
      ] as [Section, string, string, string][]).map(([s, a, big, sub]) => (
        <li key={s} className={`flex ${s === "letters" ? "col-span-2 md:col-span-1" : ""}`}>
          <button type="button" onClick={() => setTab(s)} className={`kami-card flex min-h-[112px] flex-1 flex-col items-start gap-1 rounded-2xl border border-(--k-line2) bg-(--k-card) p-3.5 text-left hover:bg-(--k-hover) ${focus}`}>
            <span className="text-[13px] font-semibold text-(--k-muted)">{a}</span>
            <span className={`font-bold ${s === "jd" ? "text-lg leading-[26px]" : "text-[26px]"}`}>{big}</span>
            <span className={`text-[13px] ${s === "jd" ? "font-semibold text-(--k-link)" : s === "letters" ? "font-semibold text-(--k-danger)" : "text-(--k-muted)"}`}>{sub}</span>
          </button>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="flex flex-1">
      {/* Wide screens: the sections down the left side. */}
      <nav aria-label={t.menu} className="hidden w-[248px] shrink-0 flex-col gap-1 border-r border-(--k-line) bg-(--k-card) px-4 py-6 md:flex">
        <div className="flex items-center gap-3 px-2 pb-5">
          <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-(--k-tint) text-lg font-bold text-(--k-link)">{initial}</span>
          <span className="flex min-w-0 flex-col"><span className="truncate text-base font-bold">{fullName || firstName}</span><span className="truncate text-[13px] text-(--k-muted)">{job}</span></span>
        </div>
        {SECTIONS.map((s) => (
          <button key={s} type="button" onClick={() => setTab(s)} aria-current={s === tab ? "page" : undefined}
            className={`flex min-h-[46px] items-center gap-3 rounded-xl px-3 text-left text-[15px] font-semibold ${focus} ${s === tab ? "bg-(--k-tint) text-(--k-link)" : "hover:bg-(--k-hover)"}`}>
            <Icon d={ICONS[s]} /><span className="flex-1">{label[s]}</span>
            {s === "letters" && <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-(--k-warn-bg) px-1.5 text-xs font-bold text-(--k-warn-text)">1</span>}
          </button>
        ))}
      </nav>

      <div className="mx-auto flex w-full min-w-0 max-w-[920px] flex-1 flex-col gap-5 px-4 pb-28 pt-6 md:px-10 md:pb-16 md:pt-8">
        <PendingLink href={`/b/${businessId}`} status={t.opening} icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>}
          className={`flex min-h-11 w-fit items-center gap-1 rounded-lg text-[15px] font-semibold text-(--k-link) ${focus}`}>
          <span>{t.allApps}</span>
        </PendingLink>

        {tab === "home" && (
          <>
            <div className="flex flex-col gap-1">
              <h1 className="text-2xl font-bold leading-8 md:text-[30px] md:leading-9">{fill(t.hello, { name: firstName })}</h1>
              <p className="text-[15px] text-(--k-muted)">{job} · {businessName}</p>
            </div>
            {todayCard}
            {tiles}
            <section className="flex flex-col gap-2.5 rounded-2xl border border-(--k-line2) bg-(--k-card) p-4">
              <h2 className="text-base font-bold">{t.waiting}</h2>
              {fixSent && <div className="flex min-h-[52px] items-center gap-3 rounded-xl border border-(--k-line2) bg-(--k-hover) px-3 py-2 text-[15px] font-semibold"><span className="flex-1">{t.tagFixWait}</span><span className="rounded-full bg-(--k-warn-bg) px-2.5 py-1 text-xs font-semibold text-(--k-warn-text)">{t.tagFixWait}</span></div>}
              <button type="button" onClick={() => setTab("letters")} className={`flex min-h-[52px] items-center gap-3 rounded-xl border border-(--k-line2) bg-(--k-hover) px-3 py-2 text-left text-[15px] font-semibold ${focus}`}>
                <span className="flex-1">{t.letters}</span><span className="rounded-full bg-(--k-card) px-2.5 py-1 text-xs font-semibold text-(--k-danger)">{fill(t.lettersNew, { n: 1 })}</span>
              </button>
            </section>
          </>
        )}

        {tab === "attendance" && (<><h1 className="text-2xl font-bold leading-8 md:text-[30px] md:leading-9">{t.attendance}</h1>{attendance}</>)}

        {tab !== "home" && tab !== "attendance" && (
          <>
            <h1 className="text-2xl font-bold leading-8 md:text-[30px] md:leading-9">{tab === "jd" ? t.jdLong : label[tab]}</h1>
            <div className="flex flex-col items-center gap-2 rounded-[18px] border border-dashed border-(--k-field) px-4 py-16 text-center">
              <span aria-hidden="true" className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-(--k-tint) text-(--k-link)"><Icon d={ICONS[tab]} size={24} /></span>
              <span className="text-base font-bold">{desc[tab]}</span>
              <span className="text-sm text-(--k-muted)">{t.notBuilt} {t.soon}.</span>
            </div>
          </>
        )}
        <p className="text-center text-xs text-(--k-muted)">{t.sample}</p>
      </div>

      {/* Phones: five sections in a bar at the bottom. */}
      <nav aria-label={t.menu} className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-(--k-line) bg-(--k-card) px-1 pb-[max(10px,env(safe-area-inset-bottom))] pt-1 md:hidden">
        {PHONE_TABS.map((s) => (
          <button key={s} type="button" onClick={() => setTab(s)} aria-current={phoneOn(s) ? "page" : undefined}
            className={`flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-lg text-xs font-semibold ${focus} ${phoneOn(s) ? "text-(--k-link)" : "text-(--k-muted)"}`}>
            <Icon d={ICONS[s]} size={22} /><span>{short[s]}</span>
          </button>
        ))}
      </nav>

      {toast && <div role="status" className="fixed bottom-24 left-1/2 z-40 max-w-[340px] -translate-x-1/2 rounded-xl bg-[#0F2A44] px-[18px] py-3 text-center text-sm font-semibold text-white shadow-lg md:bottom-8">{toast}</div>}
    </div>
  );
}
