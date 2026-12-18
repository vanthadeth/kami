"use client";

import { useEffect, useRef, useState } from "react";
import { Spinner } from "@/components/ui";
import { focus } from "@/components/kit/styles";
import { fill } from "@/lib/fill";
import type { MeStrings } from "../me-strings";

// Clock in and out. The buttons only change what you see for now: nothing is saved until the database is connected.
type Day = "out" | "in" | "done";
const SHIFT = { from: "08:00", to: "17:00" };

// Sample days before today: [days ago, in, out, tag]
const PAST: [number, string, string, string][] = [
  [1, "07:55", "17:04", ""], [2, "08:12", "17:10", "Late"], [3, "07:56", "12:03", "AL12"],
  [6, "", "", "SL"], [7, "", "", "A"], [8, "", "", "UL"], [9, "", "", "AL"],
];

const hm = (d: Date) => `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
const TAG_STYLE: Record<string, string> = {
  Late: "bg-(--k-warn-bg) text-(--k-warn-text)", A: "bg-(--k-hover) text-(--k-danger)",
  AL: "bg-(--k-tint) text-(--k-link)", AL12: "bg-(--k-tint) text-(--k-link)", SL: "bg-(--k-ok-bg) text-(--k-ok-text)", UL: "bg-(--k-ro-bg) text-(--k-ro-text)",
};

export function ClockView({ t, lang }: { t: MeStrings; lang: string }) {
  const [now, setNow] = useState<Date | null>(null);
  const [day, setDay] = useState<Day>("out");
  const [inAt, setInAt] = useState("");
  const [outAt, setOutAt] = useState("");
  const [busy, setBusy] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => { clearInterval(id); if (timer.current) clearTimeout(timer.current); };
  }, []);

  function press() {
    if (busy || day === "done" || !now) return;
    setBusy(true);
    timer.current = setTimeout(() => {
      const at = hm(new Date());
      if (day === "out") { setInAt(at); setDay("in"); } else { setOutAt(at); setDay("done"); }
      setBusy(false);
    }, 1000);
  }

  const loc = lang === "km" ? "km-KH" : "en-GB";
  const dateLine = now ? now.toLocaleDateString(loc, { weekday: "long", day: "numeric", month: "long" }) : "";
  const clock = day === "done" ? outAt : now ? hm(now) : "--:--";
  const status = day === "in" ? fill(t.sIn, { time: inAt }) : day === "done" ? t.sDone : t.sOut;
  const dot = day === "in" ? "#22C55E" : day === "done" ? "#8E8E93" : "#F59E0B";
  const label = day === "out" ? t.clockIn : day === "in" ? t.clockOut : t.cDone;
  const btn = day === "out" ? "bg-[#15803D] text-white" : day === "in" ? "bg-[#0F2A44] text-white" : "cursor-default bg-white/20 text-white/70";
  const tagText: Record<string, string> = { Late: t.tagLate, A: t.tagA, AL: t.tagAL, AL12: t.tagAL12, SL: t.tagSL, UL: t.tagUL };
  const tagCode: Record<string, string> = { Late: t.tagLate, A: "A", AL: "AL", AL12: "AL 1/2", SL: "SL", UL: "UL" };

  const week = [
    { day: t.todayWord, times: day === "out" ? "—" : fill(t.times, { a: inAt, b: outAt || "--:--" }), note: day === "in" ? t.working : "", tag: "" },
    ...PAST.map(([ago, a, b, tag]) => {
      const d = new Date(now ?? 0); d.setDate(d.getDate() - ago);
      return { day: ago === 1 ? t.yesterdayWord : now ? d.toLocaleDateString(loc, { day: "numeric", month: "short" }) : "", times: a ? fill(t.times, { a, b }) : "—", note: "", tag };
    }),
  ];

  return (
    <div className="mx-auto flex w-full max-w-[640px] flex-col gap-4">
      <h1 className="text-2xl font-bold leading-tight md:text-3xl">{t.cTitle}</h1>
      <section aria-labelledby="ct" className="flex flex-col items-center gap-3 rounded-3xl bg-gradient-to-br from-[#0F2A44] to-[#14507F] px-5 py-8 text-center text-white shadow-[0_12px_32px_rgba(15,42,68,0.35)]">
        <span id="ct" className="inline-flex min-h-7 items-center gap-2 rounded-full bg-white/15 px-3 text-[13px] font-semibold"><span aria-hidden="true" style={{ background: dot }} className="h-2 w-2 rounded-full" />{status}</span>
        <span className="text-[17px] font-bold">{dateLine}</span>
        <span className="text-[64px] font-bold leading-[1.05] tracking-[-1.5px] tabular-nums" aria-live="off">{clock}</span>
        <span className="text-sm text-[#C5D1DD]">{fill(t.shift, SHIFT)}</span>
        <button type="button" onClick={press} disabled={busy || day === "done"} aria-busy={busy}
          className={`mt-2 flex h-[60px] w-full max-w-[360px] items-center justify-center gap-2.5 rounded-2xl border-2 border-white/75 text-[17px] font-bold shadow-[0_6px_18px_rgba(0,0,0,0.3)] ${btn} ${focus}`}>
          {busy && <Spinner />}<span>{label}</span>
        </button>
        <span className="text-[13px] text-[#C5D1DD]">{t.locNote}</span>
      </section>
      <section aria-labelledby="wk" className="overflow-hidden rounded-[20px] border border-(--k-line2) bg-(--k-card)">
        <h2 id="wk" className="px-5 pb-2 pt-4 text-[17px] font-bold">{t.cWeek}</h2>
        {week.map((w, i) => (
          <div key={i} className="flex flex-wrap items-center gap-2.5 border-t border-(--k-line2) px-5 py-3">
            <span className="w-24 text-[15px] font-semibold">{w.day}</span>
            <span className="flex-1 text-sm text-(--k-muted)">{w.times}{w.note ? ` · ${w.note}` : ""}</span>
            {w.tag && <span title={tagText[w.tag]} className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${TAG_STYLE[w.tag]}`}>{tagCode[w.tag]}</span>}
          </div>
        ))}
      </section>
      <p className="text-center text-xs text-(--k-muted)">{t.sample}</p>
    </div>
  );
}
