"use client";

import { PendingLink } from "@/components/pending-link";
import { useLocalizeError } from "@/lib/errors-context";
import { useEffect, useRef, useState } from "react";
import { BUSINESS_TYPES, CURRENCIES, TIME_ZONES } from "@/lib/business-options";
import { ProgressBar, LiveStatus, Spinner } from "@/components/ui";
import { Select } from "@/components/select";
import { useOutsideDismiss } from "@/components/use-outside-dismiss";
import type { LangId } from "../../login/strings";
import { createBusiness } from "../actions";
import { fill } from "@/lib/fill";
import { TYPE_ICONS, type WizardStrings } from "./wizard-strings";

const focus = "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#00A8FF]";
const field = "h-12 w-full rounded-xl border border-(--k-field) bg-(--k-card) px-3.5 text-base text-(--k-text)";
const Check = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5" /></svg>
);
const Lock = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
);

export function Wizard({ lang, t, trialStart, trialEnd }: { lang: LangId; t: WizardStrings; trialStart: string; trialEnd: string }) {
  const localize = useLocalizeError();
  const typeNames: Record<string, string> = t.types;
  const [step, setStep] = useState(1);
  const [type, setType] = useState("");
  const [name, setName] = useState("");
  const [tz, setTz] = useState(TIME_ZONES[0].id);
  const [currency, setCurrency] = useState("USD");
  const [curOpen, setCurOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [doneId, setDoneId] = useState<string | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const curBox = useRef<HTMLDivElement>(null);
  useOutsideDismiss(curOpen, curBox, () => { setCurOpen(false); setQuery(""); });
  const first = useRef(true);

  // Move focus to the new step's title so screen readers announce it.
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    heading.current?.focus();
  }, [step, doneId]);

  const cur = CURRENCIES.find((c) => c[0] === currency) ?? CURRENCIES[0];
  const q = query.trim().toLowerCase();
  const matches = CURRENCIES.filter((c) => !q || c[0].toLowerCase().includes(q) || c[1].toLowerCase().includes(q));
  const top = matches.filter((c) => c[2]);
  const rest = matches.filter((c) => !c[2]);
  const cantNext = (step === 1 && !type) || (step === 2 && !name.trim()) || busy;

  // Each step is a browser history entry, so the phone's Back button goes to the previous step instead of leaving the wizard.
  useEffect(() => {
    const onPop = (e: PopStateEvent) => {
      const n = (e.state as { kamiWiz?: number } | null)?.kamiWiz;
      setStep(typeof n === "number" ? n : 1); setCurOpen(false); setError(null);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);
  function goStep(n: number) {
    if (n === step) return;
    if (n > step) history.pushState({ ...history.state, kamiWiz: n }, "");
    else history.go(n - step);   // popstate sets the step
    setStep(n); setCurOpen(false); setError(null);
  }

  async function next() {
    if (cantNext) return;
    if (step < 4) return goStep(step + 1);
    setBusy(true); setError(null);
    const res = await createBusiness({ name, type, timeZone: tz, currency });
    setBusy(false);
    if ("error" in res) setError(localize(res.error));
    else setDoneId(res.id);
  }

  if (doneId) {
    return (
      <div role="status" className="kami-enter flex flex-col items-center gap-4 pt-8 text-center">
        <span aria-hidden="true" className="flex h-16 w-16 items-center justify-center rounded-full bg-[#22C55E] text-[#0B1F33]"><Check size={32} /></span>
        <h1 ref={heading} tabIndex={-1} className="text-2xl font-bold leading-8 outline-none">{fill(t.doneTitle, { n: name.trim() })}</h1>
        <p className="text-[15px] text-(--k-muted)">{fill(t.trialRange, { a: trialStart, b: trialEnd })}</p>
        <div className="mt-2 flex w-full max-w-sm flex-col gap-3">
          <PendingLink href={`/b/${doneId}`} status={t.opening} iconAt="end" className={`flex h-[52px] items-center justify-center gap-2 rounded-2xl bg-(--k-btn) text-base font-semibold text-(--k-btn-text) ${focus}`}><span>{t.goBiz}</span></PendingLink>
          <PendingLink href="/" status={t.opening} iconAt="end" className={`flex h-[52px] items-center justify-center gap-2 rounded-2xl border border-(--k-field) text-base font-semibold ${focus}`}><span>{t.seeAll}</span></PendingLink>
        </div>
      </div>
    );
  }

  const review: [string, string, number, boolean][] = [
    [t.typeLabel, type ? typeNames[type] : "", 1, false],
    [t.nameLabel, name.trim(), 2, false],
    [t.tzLabel, TIME_ZONES.find((z) => z.id === tz)?.label ?? tz, 2, false],
    [t.curLabel, `${cur[0]} · ${cur[1]}`, 3, true],
  ];
  const h2 = "text-xl font-bold leading-7 outline-none";

  return (
    <div className="kami-enter flex flex-col gap-5">
      {busy && <ProgressBar />}
      <LiveStatus>{busy ? t.creating : error ?? ""}</LiveStatus>
      <div className="flex flex-col gap-1">
        <h1 className="text-[26px] font-bold leading-[34px]">{t.newTitle}</h1>
        <p className="text-[15px] leading-[22px] text-(--k-muted)">{fill(t.stepOf, { n: step, l: t.stepLong[step - 1] })}</p>
      </div>

      <ol aria-label={t.progress} className="flex gap-2">
        {t.stepShort.map((label, i) => {
          const n = i + 1;
          return (
            <li key={label} aria-current={n === step ? "step" : undefined} className="flex min-w-0 flex-1 flex-col gap-1.5">
              <span aria-hidden="true" className={`h-1.5 rounded-full ${n <= step ? "bg-[#00A8FF]" : "bg-(--k-line)"}`} />
              <span className={`truncate text-[13px] leading-[18px] ${n === step ? "font-bold text-(--k-text)" : "font-medium text-(--k-muted)"}`}>{label}</span>
            </li>
          );
        })}
      </ol>

      <div className="flex flex-col gap-5 rounded-[20px] border border-(--k-line2) bg-(--k-card) p-[clamp(18px,4vw,24px)]">
        {step === 1 && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <h2 id="type-h" ref={heading} tabIndex={-1} className={h2}>{t.typeTitle}</h2>
              <p className="text-sm leading-5 text-(--k-muted)">{t.typeSub}</p>
            </div>
            <div role="group" aria-labelledby="type-h" className="grid grid-cols-1 gap-2.5 min-[480px]:grid-cols-2">
              {BUSINESS_TYPES.map((id) => {
                const on = type === id;
                return (
                  <button key={id} type="button" onClick={() => setType(id)} aria-pressed={on}
                    className={`flex min-h-16 items-center gap-3 rounded-[14px] p-3 text-left ${on ? "border-2 border-[#00A8FF] bg-(--k-tint)" : "m-px border border-(--k-line) bg-(--k-card)"} ${focus}`}>
                    <span aria-hidden="true" className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] ${on ? "bg-[#00A8FF]" : "bg-(--k-line2)"}`}>
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={on ? "#0B1F33" : "currentColor"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={TYPE_ICONS[id]} /></svg>
                    </span>
                    <span className="text-base font-semibold">{typeNames[id]}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <h2 ref={heading} tabIndex={-1} className={h2}>{t.detailsTitle}</h2>
              <p className="text-sm leading-5 text-(--k-muted)">{t.detailsSub}</p>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="bizname" className="text-sm font-semibold">{t.nameLabel}</label>
              <input id="bizname" type="text" value={name} maxLength={120} autoComplete="organization" placeholder={t.namePlaceholder}
                onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && next()} className={`${field} ${focus}`} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="biztz" className="text-sm font-semibold">{t.tzLabel}</label>
              <Select id="biztz" value={tz} onChange={setTz} options={TIME_ZONES.map((z) => ({ value: z.id, label: z.label }))} />
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <h2 ref={heading} tabIndex={-1} className={h2}>{t.curTitle}</h2>
              <p className="text-sm leading-5 text-(--k-muted)">{t.curSub}</p>
            </div>
            <div className="flex flex-col gap-1.5">
              <span id="curlabel" className="text-sm font-semibold">{t.curLabel}</span>
              <div ref={curBox} className="relative" onKeyDown={(e) => { if (e.key === "Escape" && curOpen) { e.stopPropagation(); setCurOpen(false); } }}>
                <button type="button" onClick={() => setCurOpen(!curOpen)} aria-labelledby="curlabel" aria-haspopup="listbox" aria-expanded={curOpen}
                  className={`${field} flex items-center gap-3 text-left ${focus}`}>
                  <span className="font-bold">{cur[0]}</span>
                  <span className="flex-1 truncate text-(--k-muted)">{cur[1]}</span>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
                </button>
                {curOpen && (
                  <div className="kami-drop origin-top absolute left-0 right-0 top-[54px] z-10 flex flex-col gap-1 rounded-[14px] border border-(--k-line) bg-(--k-card) p-2 shadow-[0_8px_24px_rgba(15,42,68,0.16)]">
                    <label htmlFor="cursearch" className="sr-only">{t.curSearch}</label>
                    <input id="cursearch" type="search" autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.curSearch} className={`${field} h-11 ${focus}`} />
                    <div role="listbox" aria-labelledby="curlabel" className="flex max-h-64 flex-col gap-0.5 overflow-y-auto">
                      {[[t.mostUsed, top], [t.otherCur, rest]].map(([label, list]) => (list as typeof top).length > 0 && (
                        <div key={label as string} className="flex flex-col gap-0.5">
                          <span className="px-3 pb-0.5 pt-2 text-xs font-semibold uppercase tracking-[0.4px] text-(--k-muted)">{label as string}</span>
                          {(list as typeof top).map((c) => (
                            <button key={c[0]} type="button" role="option" aria-selected={c[0] === currency}
                              onClick={() => { setCurrency(c[0]); setCurOpen(false); setQuery(""); }}
                              className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-[15px] ${c[0] === currency ? "bg-(--k-tint) font-semibold" : "hover:bg-(--k-hover)"} ${focus}`}>
                              <span className="w-10 font-bold">{c[0]}</span>
                              <span className="flex-1 text-left">{c[1]}</span>
                              {c[0] === currency && <span className="text-(--k-link)"><Check /></span>}
                            </button>
                          ))}
                        </div>
                      ))}
                      {matches.length === 0 && <span className="px-3 py-3 text-sm text-(--k-muted)">{t.noCur}</span>}
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-start gap-2.5 rounded-xl bg-(--k-tint) p-3 text-sm leading-5">
              <span className="mt-0.5 shrink-0 text-(--k-link)"><Lock /></span>
              <span>{t.curNote}</span>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <h2 ref={heading} tabIndex={-1} className={h2}>{t.reviewTitle}</h2>
              <p className="text-sm leading-5 text-(--k-muted)">{t.reviewSub}</p>
            </div>
            <ul className="flex flex-col divide-y divide-(--k-line2) rounded-[14px] border border-(--k-line2)">
              {review.map(([label, value, to, locked]) => (
                <li key={label} className="flex items-center gap-3 px-4 py-3">
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="text-[13px] text-(--k-muted)">{label}</span>
                    <span className="break-words text-base font-semibold">{value}</span>
                    {locked && <span className="flex items-center gap-1 text-xs text-(--k-muted)"><Lock size={14} /><span>{t.lockedNote}</span></span>}
                  </div>
                  <button type="button" onClick={() => goStep(to)} aria-label={fill(t.editOf, { x: label })} className={`min-h-11 rounded-lg px-3 text-[15px] font-semibold text-(--k-link) ${focus}`}>{t.edit}</button>
                </li>
              ))}
            </ul>
            <div className="flex items-center gap-3 rounded-[14px] bg-(--k-ok-bg) p-3.5 text-(--k-ok-text)">
              <Check size={20} />
              <div className="flex flex-col">
                <span className="text-[15px] font-bold">{t.trialTitle}</span>
                <span className="text-sm">{fill(t.trialRange, { a: trialStart, b: trialEnd })}</span>
              </div>
            </div>
            {error && <p role="alert" className="text-sm font-semibold text-red-600">{error}</p>}
          </div>
        )}

        {cantNext && !busy && (step === 1 || step === 2) && <p id="wiz-need" className="text-sm text-(--k-muted)">{step === 1 ? t.needType : t.needName}</p>}
        <div className="flex gap-3">
          {step === 1 ? (
            <PendingLink href="/" status={t.opening} iconAt="end" className={`flex h-14 items-center justify-center gap-2 rounded-2xl border border-(--k-field) px-5 text-base font-semibold ${focus}`}><span>{t.cancel}</span></PendingLink>
          ) : (
            <button type="button" onClick={() => goStep(step - 1)} disabled={busy} className={`flex h-14 items-center justify-center gap-1.5 rounded-2xl border border-(--k-field) px-5 text-base font-semibold disabled:opacity-50 ${focus}`}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
              <span>{t.back}</span>
            </button>
          )}
          <button type="button" onClick={next} disabled={cantNext}
            className={`flex h-14 flex-1 items-center justify-center gap-2 rounded-2xl bg-(--k-btn) text-base font-semibold text-(--k-btn-text) ${busy ? "cursor-progress opacity-85" : "disabled:opacity-50"} ${focus}`} aria-busy={busy} aria-describedby={cantNext && !busy ? "wiz-need" : undefined}>
            {busy && <Spinner />}
            <span>{step === 4 ? (busy ? t.creating : t.startTrial) : t.next}</span>
            {step < 4 && <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="M13 6l6 6-6 6" /></svg>}
          </button>
        </div>
      </div>
    </div>
  );
}
