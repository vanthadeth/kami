"use client";

import { PendingLink } from "@/components/pending-link";
import type { SubPhase } from "@/lib/subscription";
import type { LangId } from "../../../login/strings";
import { fill, plural } from "@/lib/fill";
import type { SubStrings } from "./subscription-strings";

const focus = "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#00A8FF]";

// Colours for each phase: [chip/banner background, text, bar colour]
const TONE: Record<SubPhase, [string, string, string]> = {
  trial: ["var(--k-tint)", "var(--k-link)", "#00A8FF"],
  ending: ["var(--k-warn-bg)", "var(--k-warn-text)", "#F59E0B"],
  grace: ["var(--k-grace-bg)", "var(--k-grace-text)", "#F97316"],
  readonly: ["var(--k-ro-bg)", "var(--k-ro-text)", "#94A3B8"],
  paused: ["var(--k-ro-bg)", "var(--k-ro-text)", "#94A3B8"],
  paid: ["var(--k-ok-bg)", "var(--k-ok-text)", "#22C55E"],
};

export type SubData = {
  businessId: string; businessName: string; isOwner: boolean; phase: SubPhase;
  trialDays: number; graceDays: number; day: number; daysLeft: number; progress: number;
  started: string; trialEnd: string; readOnlyFrom: string;
};

export function SubscriptionView({ lang, t, data }: { lang: LangId; t: SubStrings; data: SubData }) {
  const { phase, isOwner } = data;
  const tone = TONE[phase];
  const urgent = phase === "ending" || phase === "grace" || phase === "readonly";
  const inTrial = phase === "trial" || phase === "ending";
  const pct = Math.round(data.progress * 100);

  const bannerText =
    phase === "ending" ? fill(plural(data.daysLeft, t.bEnding_one, t.bEnding), { n: data.daysLeft }) : phase === "grace" ? fill(plural(data.daysLeft, t.bGrace_one, t.bGrace), { n: data.daysLeft })
    : phase === "readonly" ? t.bRO : phase === "paused" ? t.bPaused : "";
  const bigNum = inTrial || phase === "grace" ? String(data.daysLeft) : phase === "paid" ? "✓" : phase === "paused" ? "II" : "0";
  const bigSub = inTrial ? t.subTrial : phase === "grace" ? t.subGrace : phase === "paid" ? t.subPaid : phase === "paused" ? t.subPaused : t.subRO;
  const showBar = inTrial || phase === "grace";
  const dayText = phase === "grace" ? fill(t.graceOf, { d: data.day, n: data.graceDays }) : fill(t.dayOf, { d: data.day, n: data.trialDays });
  const facts: [string, string][] = [[t.started, data.started], [t.trialEnds, data.trialEnd], [phase === "readonly" ? t.since : t.roFrom, data.readOnlyFrom]];
  const nowIdx = phase === "grace" ? 1 : phase === "readonly" ? 2 : 0;
  const trial = data.trialDays, grace = data.graceDays;
  const stepRange = [fill(t.steps[0].range, { end: trial }), fill(t.steps[1].range, { start: trial + 1, end: trial + grace }), fill(t.steps[2].range, { start: trial + grace + 1 })];
  const steps = t.steps.map((x, i): [string, string, string] => [x.title, stepRange[i], x.desc]);
  const ctaText = phase === "paid" ? t.changePlan : phase === "readonly" ? t.editAgain : t.seePlans;
  const showPlans = phase !== "paused";

  return (
    <div className="kami-enter flex flex-col gap-5">
      <PendingLink href={`/b/${data.businessId}/manage`} status={t.opening} icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>}
        className={`flex min-h-11 w-fit items-center gap-1 rounded-lg text-[15px] font-semibold text-(--k-link) ${focus}`}>
        <span>{t.back}</span>
      </PendingLink>
      <div className="flex flex-col gap-1">
        <h1 className="text-[26px] font-bold leading-[34px]">{t.title}</h1>
        <p className="text-[15px] text-(--k-muted)">{data.businessName} · {isOwner ? t.owner : ""}</p>
      </div>

      {bannerText && (
        <div role="status" style={{ background: tone[0], color: tone[1] }} className="flex items-start gap-2.5 rounded-[14px] px-4 py-3.5 text-[15px] font-semibold leading-[22px]">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="mt-px shrink-0"><circle cx="12" cy="12" r="9" /><path d="M12 7.5v5.5M12 16.5v.01" /></svg>
          <span>{bannerText}</span>
        </div>
      )}

      <div className="flex flex-wrap gap-4">
        <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-4 rounded-[20px] border border-(--k-line2) bg-(--k-card) p-6">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-semibold text-(--k-muted)">{t.current}</span>
            <span style={{ background: tone[0], color: tone[1] }} className="rounded-full px-2.5 py-1 text-[13px] font-semibold">{t.chips[phase]}</span>
          </div>
          <div className="flex items-center gap-4">
            <div aria-hidden="true" style={{ background: `conic-gradient(${tone[2]} ${Math.round(data.progress * 360)}deg, var(--k-line2) 0deg)` }} className="flex h-[88px] w-[88px] shrink-0 items-center justify-center rounded-full">
              <div className="flex h-[70px] w-[70px] items-center justify-center rounded-full bg-(--k-card) text-[26px] font-bold">{bigNum}</div>
            </div>
            <div className="flex min-w-0 flex-col gap-1">
              <span className="text-xl font-bold leading-7">{phase === "paid" ? t.paidPlan : t.freePlan}</span>
              <span className="text-sm leading-5 text-(--k-muted)">{bigSub}</span>
            </div>
          </div>
          {showBar && (
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between text-[13px] font-semibold">
                <span>{dayText}</span><span className="text-(--k-muted)">{fill(plural(data.daysLeft, t.left_one, t.left), { n: data.daysLeft })}</span>
              </div>
              <div role="img" aria-label={dayText} className="h-2 overflow-hidden rounded-full bg-(--k-line2)">
                <div style={{ width: `${pct}%`, background: tone[2] }} className="h-full rounded-full" />
              </div>
            </div>
          )}
          {phase !== "paid" && phase !== "paused" && (
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-[15px]">
              {facts.map(([k, v]) => (<div key={k} className="contents"><dt className="text-(--k-muted)">{k}</dt><dd className="text-right font-semibold">{v}</dd></div>))}
            </dl>
          )}
          {showPlans && (
            <div className="flex flex-col gap-2">
              <a href="#plans" className={`flex h-[52px] items-center justify-center gap-2 rounded-[14px] text-base font-semibold ${urgent ? "bg-(--k-btn) text-(--k-btn-text)" : "bg-(--k-card) text-(--k-text) shadow-[inset_0_0_0_1px_var(--k-field)]"} ${focus}`}>
                <span>{ctaText}</span>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
              </a>
              {!isOwner && <p className="text-center text-[13px] text-(--k-muted)">{t.ownerOnly}</p>}
            </div>
          )}
        </div>

        {(inTrial || phase === "grace" || phase === "readonly") && (
          <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-4 rounded-[20px] border border-(--k-line2) bg-(--k-card) p-6">
            <h2 className="text-lg font-bold">{t.nextTitle}</h2>
            <ol className="flex flex-col">
              {steps.map(([title, when, desc], i) => (
                <li key={title} className="flex gap-3.5">
                  <div className="flex w-7 shrink-0 flex-col items-center">
                    <span aria-hidden="true" className={`flex h-7 w-7 items-center justify-center rounded-full text-[13px] font-bold ${i === nowIdx ? "bg-[#00A8FF] text-[#0B1F33]" : i < nowIdx ? "bg-(--k-line) text-(--k-text)" : "bg-(--k-card) text-(--k-muted) shadow-[inset_0_0_0_2px_var(--k-line)]"}`}>{i + 1}</span>
                    {i < 2 && <span aria-hidden="true" className="min-h-5 w-0.5 flex-1 bg-(--k-line)" />}
                  </div>
                  <div className="flex flex-1 flex-col gap-[3px] pb-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-bold">{title}</span>
                      {i === nowIdx && <span className="rounded-full bg-(--k-tint) px-2 py-[3px] text-xs font-semibold text-(--k-link)">{t.youAreHere}</span>}
                    </div>
                    <span className="text-[13px] font-semibold text-(--k-muted)">{when}</span>
                    <span className="text-sm leading-5 text-(--k-muted)">{desc}</span>
                  </div>
                </li>
              ))}
            </ol>
            <p className="text-sm leading-5 text-(--k-muted)">{t.safe}</p>
          </div>
        )}
      </div>

      {showPlans && (
        <section id="plans" aria-labelledby="plans-h" className="flex scroll-mt-4 flex-col gap-4 pt-2">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="flex flex-col gap-1">
              <h2 id="plans-h" className="text-xl font-bold leading-7">{t.plansTitle}</h2>
              <p className="text-[15px] text-(--k-muted)">{t.plansSub}</p>
            </div>
          </div>
          <ul className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-3.5">
            {(["starter", "growth", "pro"] as const).map((id) => {
              const p = t.plans[id];
              const rec = id === "growth";
              return (
                <li key={id} className={`flex flex-col gap-3.5 rounded-[20px] bg-(--k-card) p-[22px] ${rec ? "border-2 border-[#00A8FF]" : "m-px border border-(--k-line)"}`}>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-bold">{p.name}</h3>
                    {rec && <span className="rounded-full bg-(--k-tint) px-2 py-[3px] text-xs font-semibold text-(--k-link)">{t.recommended}</span>}
                  </div>
                  <p className="text-sm leading-5 text-(--k-muted)">{p.desc}</p>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-base font-bold">{t.price}</span>
                  </div>
                  <span className="flex h-12 items-center justify-center rounded-[14px] bg-(--k-line2) text-[15px] font-semibold text-(--k-muted)">{t.soon}</span>
                  <ul className="flex flex-col gap-2">
                    {p.feats.map((f) => (
                      <li key={f} className="flex items-center gap-2 text-sm">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#16A34A" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0"><path d="M20 6L9 17l-5-5" /></svg>
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ul>
          <p className="rounded-xl bg-(--k-tint) px-4 py-3 text-[15px] font-semibold text-(--k-link)">{t.notOpen}</p>
        </section>
      )}
    </div>
  );
}
