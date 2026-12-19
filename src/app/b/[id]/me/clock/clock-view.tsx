"use client";

import { useEffect, useRef, useState } from "react";
import { Spinner } from "@/components/ui";
import { focus } from "@/components/kit/styles";
import { fill } from "@/lib/fill";
import type { MeStrings } from "../me-strings";
import { clockIn, clockOut } from "./actions";
import type { DayRow } from "./attendance-format";

// Clock in and out. Your clock-ins are saved in the database; leave and absence tags come with the Leave chunk.
type Day = "out" | "in" | "done";

const hm = (d: Date) => `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;

export function ClockView({ t, lang, businessId, shift, today, days }: { t: MeStrings; lang: string; businessId: string; shift: { from: string; to: string }; today: string; days: DayRow[] }) {
  const first = days.find((d) => d.date === today);
  const past = days.filter((d) => d.date !== today);
  const [now, setNow] = useState<Date | null>(null);
  const [day, setDay] = useState<Day>(first ? (first.outAt ? "done" : "in") : "out");
  const [inAt, setInAt] = useState(first?.inAt ?? "");
  const [outAt, setOutAt] = useState(first?.outAt ?? "");
  const [todayLate, setTodayLate] = useState(first?.late ?? 0);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => { clearInterval(id); if (timer.current) clearTimeout(timer.current); };
  }, []);

  async function press() {
    if (busy || day === "done" || !now) return;
    setBusy(true); setFailed(false);
    const res = await (day === "out" ? clockIn(businessId) : clockOut(businessId));
    if ("error" in res) setFailed(true);
    else { setInAt(res.row.inAt); setOutAt(res.row.outAt); setTodayLate(res.row.late); setDay(res.row.outAt ? "done" : "in"); }
    setBusy(false);
  }

  const loc = lang === "km" ? "km-KH" : "en-GB";
  const dateLine = now ? now.toLocaleDateString(loc, { weekday: "long", day: "numeric", month: "long" }) : "";
  const clock = day === "done" ? outAt : now ? hm(now) : "--:--";
  const status = day === "in" ? fill(t.sIn, { time: inAt }) : day === "done" ? t.sDone : t.sOut;
  const dot = day === "in" ? "#22C55E" : day === "done" ? "#8E8E93" : "#F59E0B";
  const label = day === "out" ? t.clockIn : day === "in" ? t.clockOut : t.cDone;
  const btn = day === "out" ? "bg-[#15803D] text-white" : day === "in" ? "bg-[#0F2A44] text-white" : "cursor-default bg-white/20 text-white/70";

  const yesterday = new Date(`${today}T00:00:00Z`); yesterday.setUTCDate(yesterday.getUTCDate() - 1);
  const yKey = yesterday.toISOString().slice(0, 10);
  const week = [
    { day: t.todayWord, times: day === "out" ? "—" : fill(t.times, { a: inAt, b: outAt || "--:--" }), note: day === "in" ? t.working : "", late: day === "out" ? 0 : todayLate },
    ...past.map((d) => ({
      day: d.date === yKey ? t.yesterdayWord : new Date(`${d.date}T00:00:00Z`).toLocaleDateString(loc, { day: "numeric", month: "short", timeZone: "UTC" }),
      times: fill(t.times, { a: d.inAt, b: d.outAt || "--:--" }), note: "", late: d.late,
    })),
  ];

  return (
    <div className="mx-auto flex w-full max-w-[640px] flex-col gap-4">
      <h1 className="text-2xl font-bold leading-tight md:text-3xl">{t.cTitle}</h1>
      <section aria-labelledby="ct" className="flex flex-col items-center gap-3 rounded-3xl bg-gradient-to-br from-[#0F2A44] to-[#14507F] px-5 py-8 text-center text-white shadow-[0_12px_32px_rgba(15,42,68,0.35)]">
        <span id="ct" className="inline-flex min-h-7 items-center gap-2 rounded-full bg-white/15 px-3 text-[13px] font-semibold"><span aria-hidden="true" style={{ background: dot }} className="h-2 w-2 rounded-full" />{status}</span>
        <span className="text-[17px] font-bold">{dateLine}</span>
        <span className="text-[64px] font-bold leading-[1.05] tracking-[-1.5px] tabular-nums" aria-live="off">{clock}</span>
        <span className="text-sm text-[#C5D1DD]">{fill(t.shift, shift)}</span>
        <button type="button" onClick={press} disabled={busy || day === "done"} aria-busy={busy}
          className={`mt-2 flex h-[60px] w-full max-w-[360px] items-center justify-center gap-2.5 rounded-2xl border-2 border-white/75 text-[17px] font-bold shadow-[0_6px_18px_rgba(0,0,0,0.3)] ${btn} ${focus}`}>
          {busy && <Spinner />}<span>{label}</span>
        </button>
        {failed && <span role="alert" className="text-[13px] font-semibold text-[#FCA5A5]">{t.cFail}</span>}
        <span className="text-[13px] text-[#C5D1DD]">{t.locNote}</span>
      </section>
      <section aria-labelledby="wk" className="overflow-hidden rounded-[20px] border border-(--k-line2) bg-(--k-card)">
        <h2 id="wk" className="px-5 pb-2 pt-4 text-[17px] font-bold">{t.cWeek}</h2>
        {days.length === 0 && day === "out" && <p className="border-t border-(--k-line2) px-5 py-4 text-sm text-(--k-muted)">{t.cNone}</p>}
        {week.filter((w, i) => i > 0 || day !== "out").map((w, i) => (
          <div key={i} className="flex flex-wrap items-center gap-2.5 border-t border-(--k-line2) px-5 py-3">
            <span className="w-24 text-[15px] font-semibold">{w.day}</span>
            <span className="flex-1 text-sm text-(--k-muted)">{w.times}{w.note ? ` · ${w.note}` : ""}</span>
            {w.late > 0 && <span className="rounded-full bg-(--k-warn-bg) px-2.5 py-0.5 text-xs font-bold text-(--k-warn-text)">{t.tagLate} {w.late}</span>}
          </div>
        ))}
      </section>
    </div>
  );
}
