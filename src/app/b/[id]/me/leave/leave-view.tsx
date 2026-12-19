"use client";

import { useState } from "react";
import { Spinner } from "@/components/ui";
import { focus } from "@/components/kit/styles";
import { fill } from "@/lib/fill";
import type { MeStrings } from "../me-strings";
import { editLeave, requestLeave, voidLeave } from "./actions";
import type { LeaveKind, LeavePart, LeaveStatus as Status, Req } from "./leave-format";

// Leave page. Real: requests are saved through the database; the owner approves (a screen for that comes later).
const KINDS: LeaveKind[] = ["annual", "sick", "unpaid"];
const PARTS: LeavePart[] = ["full", "first", "second"];
const ROSTER = false;         // people on a roster see "start / end of shift" instead of morning / evening
const SPAN = 90;              // days you can pick, counted from today

const chip = (s: Status) => `inline-flex min-h-6 items-center whitespace-nowrap rounded-full px-2.5 text-xs font-bold ${s === "approved" ? "bg-(--k-ok-bg) text-(--k-ok-text)" : s === "void" || s === "declined" ? "bg-(--k-ro-bg) text-(--k-ro-text)" : "bg-(--k-tint) text-(--k-link)"}`;
const card = "rounded-[20px] border border-(--k-line2) bg-(--k-card)";

type Props = { t: MeStrings; lang: string; businessId: string; tz: string; today: string; allow: { annual: number; sick: number }; initial: Req[] };
const addDays = (iso: string, n: number) => { const d = new Date(`${iso}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

export function LeaveView({ t, lang, businessId, tz, today, allow, initial }: Props) {
  const [view, setView] = useState<"list" | "form" | "sent">("list");
  const [reqs, setReqs] = useState<Req[]>(initial);
  const [ty, setTy] = useState(0);
  const [f, setF] = useState(0);
  const [to, setTo] = useState(0);
  const [part, setPart] = useState(0);
  const [dd, setDd] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [voiding, setVoiding] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [lastEdit, setLastEdit] = useState(false);
  const [detail, setDetail] = useState<string | null>(null);
  const [asking, setAsking] = useState(false);

  const loc = lang === "km" ? "km-KH" : lang === "en" ? "en-GB" : lang;
  const fmtDay = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString(loc, { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
  const fmtTime = (iso: string) => new Date(iso).toLocaleString(loc, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: tz });
  const days = Array.from({ length: SPAN }, (_, i) => addDays(today, i));
  const dayOpts = days.map(fmtDay);
  const typeOpts = [t.lvAnnual, t.lvSick, t.lvUnpaid];
  const kind = KINDS[ty];
  const half = part > 0;
  const toEff = half ? f : Math.max(to, f);
  const nDays = half ? 0.5 : toEff - f + 1;
  // Days left this year for the chosen type. When editing, the request being edited does not count against you.
  const year = days[f].slice(0, 4);
  const used = reqs.filter((r) => r.kind === kind && r.id !== editing && (r.status === "pending" || r.status === "approved") && r.from.slice(0, 4) === year).reduce((n, r) => n + r.days, 0);
  const left = kind === "unpaid" ? null : allow[kind] - used;
  const after = left === null ? null : left - nDays;
  const over = after !== null && after < 0;
  const nTxt = (n: number) => (n === 0.5 ? t.lvHalfD : `${n} ${n === 1 ? t.lvDay : t.lvDays}`);
  const subOf = (e: Req) => `${e.part !== "full" || e.from === e.to ? fmtDay(e.from) : `${fmtDay(e.from)} ${t.lvTo2} ${fmtDay(e.to)}`} · ${nTxt(e.days)}`;
  const partLbl = [t.lvFull, ROSTER ? t.lvStart : t.lvMorning, ROSTER ? t.lvEnd : t.lvEvening];
  const partHint = [t.lvHintFull, ROSTER ? t.lvHintStart : t.lvHintMorning, ROSTER ? t.lvHintEnd : t.lvHintEvening][part];
  const statusText = (s: Status) => (s === "approved" ? t.lvAppr : s === "void" ? t.lvVoided : s === "declined" ? t.lvDeclined : t.lvPend);
  const sum = over ? fill(t.lvOver, { n: left ?? 0 }) : after === null ? `${nTxt(nDays)}. ${t.lvFree}` : `${nTxt(nDays)}. ${fill(t.lvLeft, { n: after })}`;
  const leftOf = (k: "annual" | "sick") => allow[k] - reqs.filter((r) => r.kind === k && (r.status === "pending" || r.status === "approved") && r.from.slice(0, 4) === today.slice(0, 4)).reduce((n, r) => n + r.days, 0);
  const waiting = reqs.filter((r) => r.status === "pending").length;

  function reset() { setView("list"); setDd(null); setPart(0); setTy(0); setF(0); setTo(0); setEditing(null); setFailed(null); }
  async function send() {
    if (sending || over) return;
    setSending(true); setDd(null); setFailed(null);
    const res = editing
      ? await editLeave(businessId, editing, kind, days[f], days[toEff], PARTS[part])
      : await requestLeave(businessId, kind, days[f], days[toEff], PARTS[part]);
    setSending(false);
    if ("error" in res) { setFailed(res.error || t.lvFail); return; }
    setReqs((r) => (editing ? r.map((x) => (x.id === editing ? res.req : x)) : [res.req, ...r]));
    setLastEdit(!!editing); setEditing(null); setView("sent");
  }
  const sel = reqs.find((r) => r.id === detail);
  function startEdit(r: Req) {
    const i = Math.max(0, days.indexOf(r.from));
    setEditing(r.id); setTy(KINDS.indexOf(r.kind)); setF(i); setTo(Math.max(0, days.indexOf(r.to))); setPart(PARTS.indexOf(r.part));
    setView("form"); setDd(null); setDetail(null); setAsking(false); setFailed(null);
  }
  async function voidIt(id: string) {
    if (voiding) return;
    setVoiding(true);
    const res = await voidLeave(businessId, id);
    setVoiding(false);
    if ("error" in res) { setFailed(res.error || t.lvFail); setAsking(false); return; }
    setReqs((r) => r.map((x) => (x.id === id ? res.req : x))); setAsking(false);
  }
  function closeSheet() { setDetail(null); setAsking(false); setFailed(null); }

  const steps: string[][] = !sel ? [] : sel.status === "approved" ? [["done", t.lvTlSent, fmtTime(sel.sent)], ["done", t.lvTlAppr, sel.decided ? fmtTime(sel.decided) : ""]]
    : sel.status === "declined" ? [["done", t.lvTlSent, fmtTime(sel.sent)], ["done", t.lvTlDecl, sel.decided ? fmtTime(sel.decided) : ""]]
    : sel.status === "void" ? [["done", t.lvTlSent, fmtTime(sel.sent)], ["done", t.lvTlVoid, ""]]
    : [["done", t.lvTlSent, fmtTime(sel.sent)], ["now", t.lvTlWait, t.lvTlWaitSub], ["todo", t.lvTlDec, ""]];

  function Dropdown({ id, label, value, opts, cur, pick, locked }: { id: string; label: string; value: string; opts: string[]; cur: number; pick: (i: number) => void; locked?: boolean }) {
    const open = dd === id && !locked;
    return (
      <div className="relative flex flex-col gap-1.5">
        <span className="text-[13px] font-semibold text-(--k-muted)">{label}</span>
        <button type="button" onClick={() => setDd(open ? null : id)} aria-haspopup="listbox" aria-expanded={open} disabled={locked}
          className={`flex min-h-12 w-full items-center gap-2 rounded-xl border bg-(--k-hover) px-3.5 text-[15px] font-medium ${open ? "border-[#007AFF]" : "border-(--k-line)"} ${locked ? "text-(--k-muted)" : "text-(--k-text)"} ${focus}`}>
          <span className="flex-1 text-left">{value}</span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
        </button>
        {open && (
          <>
            <button type="button" onClick={() => setDd(null)} aria-label={t.lvClose} className="fixed inset-0 z-10 cursor-default border-0 bg-transparent" />
            <div role="listbox" className="absolute inset-x-0 top-[76px] z-20 flex max-h-[232px] flex-col gap-0.5 overflow-y-auto rounded-[14px] border border-(--k-line) bg-(--k-card) p-1.5 shadow-[0_12px_32px_rgba(0,0,0,0.25)]">
              {opts.map((o, i) => (
                <button key={o} type="button" role="option" aria-selected={i === cur} onClick={() => pick(i)}
                  className={`flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-[15px] ${i === cur ? "bg-(--k-tint) font-semibold" : "font-medium"} ${focus}`}>
                  <span className="flex-1 text-left">{o}</span>
                  {i === cur && <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--k-link)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5" /></svg>}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    );
  }

  const balance = (
    <section aria-labelledby="bal" className={`${card} flex flex-col gap-3.5 p-4`}>
      <h2 id="bal" className="text-[17px] font-bold">{t.leaveT}</h2>
      {[{ name: t.annual, left: leftOf("annual"), of: allow.annual, color: "#00A8FF" }, { name: t.sick, left: leftOf("sick"), of: allow.sick, color: "#22C55E" }].map((l) => (
        <div key={l.name} className="flex flex-col gap-2">
          <div className="flex items-baseline gap-2"><span className="flex-1 text-[15px] font-semibold">{l.name}</span><span className="text-[22px] font-bold">{l.left}</span><span className="text-[13px] text-(--k-muted)">{fill(t.leaveOf, { n: l.of })}</span></div>
          <div className="h-2.5 overflow-hidden rounded-full bg-(--k-ro-bg)"><div style={{ width: `${l.of > 0 ? Math.max(0, Math.min(100, (l.left / l.of) * 100)) : 0}%`, background: l.color }} className="h-full rounded-full" /></div>
        </div>
      ))}
      {waiting > 0 && <span className="text-[13px] leading-[18px] text-(--k-muted)">{fill(t.lvNote, { n: waiting })}</span>}
      {view === "list" && <button type="button" onClick={() => setView("form")} className={`h-[52px] rounded-[14px] bg-[#22C55E] text-[17px] font-bold text-[#0F2A44] ${focus}`}>{t.lvReq}</button>}
    </section>
  );

  const list = (
    <section aria-labelledby="mr" className={`${card} overflow-hidden`}>
      <h2 id="mr" className="px-4 pb-2 pt-4 text-[17px] font-bold">{t.lvMine}</h2>
      {reqs.map((r) => (
        <div key={r.id} className="border-t border-(--k-line2) px-4 py-3">
          <button type="button" onClick={() => { setDetail(r.id); setDd(null); setAsking(false); }} aria-haspopup="dialog" className={`flex min-h-10 w-full items-center gap-3 text-left ${focus}`}>
            <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-(--k-tint) text-(--k-link)"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 3v3 M17 3v3 M4 8h16v13H4z" /></svg></span>
            <span className="flex min-w-0 flex-1 flex-col"><span className={`text-[15px] font-semibold ${r.status === "void" ? "text-(--k-muted) line-through" : ""}`}>{typeOpts[KINDS.indexOf(r.kind)]}</span><span className="text-[13px] text-(--k-muted)">{subOf(r)}</span></span>
            <span className={chip(r.status)}>{statusText(r.status)}</span>
          </button>
        </div>
      ))}
    </section>
  );

  const form = (
    <section aria-labelledby="rf" className={`${card} flex flex-col gap-3.5 p-4`}>
      <h2 id="rf" className="text-[17px] font-bold">{editing ? t.lvEditT : t.lvReq}</h2>
      <Dropdown id="type" label={t.lvType} value={typeOpts[ty]} opts={typeOpts} cur={ty} pick={(i) => { setTy(i); setDd(null); }} />
      <Dropdown id="from" label={t.lvFrom} value={dayOpts[f]} opts={dayOpts} cur={f} pick={(i) => { setF(i); setTo(Math.max(to, i)); setDd(null); }} />
      <Dropdown id="to" label={t.lvTo} value={dayOpts[toEff]} opts={dayOpts} cur={toEff} pick={(i) => { setTo(i); setDd(null); }} locked={half} />
      <div className="flex flex-col gap-1.5">
        <span className="text-[13px] font-semibold text-(--k-muted)">{t.lvPart}</span>
        <div role="radiogroup" aria-label={t.lvPart} className="flex gap-1.5">
          {partLbl.map((l, i) => <button key={l} type="button" role="radio" aria-checked={part === i} onClick={() => { setPart(i); setDd(null); }}
            className={`min-h-12 flex-1 rounded-xl border px-1.5 text-sm ${part === i ? "border-[#007AFF] bg-(--k-tint) font-bold" : "border-(--k-line) bg-(--k-card) font-medium"} ${focus}`}>{l}</button>)}
        </div>
        <span className="text-[13px] text-(--k-muted)">{partHint}</span>
      </div>
      <div className={`rounded-xl px-3.5 py-3 text-sm font-semibold leading-5 ${over ? "bg-(--k-ro-bg) text-(--k-ro-text)" : "bg-(--k-ok-bg) text-(--k-ok-text)"}`}>{sum}</div>
      {failed && <div role="alert" className="rounded-xl bg-(--k-ro-bg) px-3.5 py-3 text-sm font-semibold leading-5 text-(--k-ro-text)">{failed}</div>}
      <button type="button" onClick={send} disabled={sending || over} aria-busy={sending}
        className={`flex h-[52px] items-center justify-center gap-2.5 rounded-[14px] text-[17px] font-bold ${over ? "bg-(--k-ro-bg) text-(--k-muted)" : "bg-[#22C55E] text-[#0F2A44]"} ${focus}`}>
        {sending && <Spinner />}<span>{editing ? t.lvSave : t.lvSend}</span>
      </button>
      {editing && <button type="button" onClick={reset} className={`min-h-11 text-[15px] font-semibold text-(--k-link) ${focus}`}>{t.lvCancel}</button>}
    </section>
  );

  const sent = (
    <section aria-live="polite" className={`${card} flex flex-col items-center gap-3 px-5 py-7 text-center`}>
      <span aria-hidden="true" className="flex h-16 w-16 items-center justify-center rounded-full bg-[#22C55E] text-white"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5" /></svg></span>
      <h2 className="text-xl font-bold">{lastEdit ? t.lvSavedT : t.lvSentT}</h2>
      <span className="text-[15px] leading-[22px] text-(--k-muted)">{lastEdit ? t.lvSavedS : t.lvSentS}</span>
      <button type="button" onClick={reset} className={`mt-2 h-12 rounded-[14px] border border-(--k-line) bg-(--k-card) px-7 text-base font-bold ${focus}`}>{t.lvDone}</button>
    </section>
  );

  return (
    <div className="mx-auto flex w-full max-w-[640px] flex-col gap-4 md:max-w-[960px]">
      {view !== "list" && <button type="button" onClick={reset} className={`flex min-h-11 w-fit items-center gap-1.5 text-[15px] font-semibold text-(--k-link) ${focus}`}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>{t.lvBack}</button>}
      <div className="flex flex-col gap-0.5"><h1 className="text-2xl font-bold leading-tight md:text-3xl">{t.lvT}</h1><span className="text-[15px] text-(--k-muted)">{t.lvSub}</span></div>
      {view === "list" && <div className="grid gap-4 md:grid-cols-2 md:items-start">{balance}{list}</div>}
      {view === "form" && <div className="grid gap-4 md:grid-cols-2 md:items-start">{form}{balance}</div>}
      {view === "sent" && sent}

      {sel && (
        <div className="fixed inset-0 z-[60] flex flex-col items-center justify-end">
          <button type="button" onClick={closeSheet} aria-label={t.lvClose} className="absolute inset-0 cursor-default border-0 bg-black/45" />
          <div role="dialog" aria-label={t.lvDet} className="relative flex max-h-[88%] w-full max-w-[560px] flex-col gap-4 overflow-y-auto rounded-t-3xl bg-(--k-card) px-5 pb-6 pt-3 text-(--k-text) shadow-[0_-8px_32px_rgba(0,0,0,0.3)]">
            <span aria-hidden="true" className="h-[5px] w-10 self-center rounded-full bg-(--k-line)" />
            <div className="flex items-center gap-3">
              <div className="flex min-w-0 flex-1 flex-col gap-0.5"><h2 className="text-xl font-bold">{typeOpts[KINDS.indexOf(sel.kind)]}</h2><span className="text-sm text-(--k-muted)">{subOf(sel)}</span></div>
              <span className={chip(sel.status)}>{statusText(sel.status)}</span>
            </div>
            <div className="flex items-center gap-3 rounded-2xl bg-(--k-hover) p-3">
              <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0F2A44] text-white"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" /></svg></span>
              <div className="flex min-w-0 flex-1 flex-col"><span className="text-xs text-(--k-muted)">{sel.status === "approved" || sel.status === "declined" ? t.lvDecBy : sel.status === "void" ? t.lvSentTo : t.lvWaitFor}</span><span className="text-base font-bold">{t.lvOwner}</span><span className="text-[13px] text-(--k-muted)">{t.lvMgrRole}</span></div>
            </div>
            <div className="flex flex-col gap-0.5">
              <h3 className="mb-2 text-[15px] font-bold">{t.lvTl}</h3>
              {steps.map(([k, text, when], i) => (
                <div key={text} className="flex gap-3">
                  <div className="flex w-5 shrink-0 flex-col items-center">
                    <span className={`box-border h-5 w-5 shrink-0 rounded-full ${k === "done" ? "bg-[#22C55E]" : k === "now" ? "border-[5px] border-[#00A8FF] bg-(--k-card)" : "border-2 border-(--k-line) bg-(--k-card)"}`} />
                    {i < steps.length - 1 && <span className={`mt-0.5 min-h-3.5 w-0.5 flex-1 ${k === "done" ? "bg-[#22C55E]" : "bg-(--k-line)"}`} />}
                  </div>
                  <div className="flex flex-col pb-3.5"><span className={`text-[15px] ${k === "todo" ? "font-medium text-(--k-muted)" : "font-semibold"}`}>{text}</span><span className="text-[13px] text-(--k-muted)">{when}</span></div>
                </div>
              ))}
            </div>
            {sel.status === "pending" && !asking && (
              <div className="flex gap-2">
                <button type="button" onClick={() => startEdit(sel)} className={`h-12 flex-1 rounded-[14px] border border-(--k-line) bg-(--k-card) text-base font-bold ${focus}`}>{t.lvEditBtn}</button>
                <button type="button" onClick={() => setAsking(true)} className={`h-12 flex-1 rounded-[14px] border border-(--k-line) bg-(--k-card) text-base font-bold ${focus}`}>{t.lvVoidBtn}</button>
              </div>
            )}
            {sel.status === "pending" && asking && (
              <div role="alertdialog" aria-label={t.lvVoidQ} className="flex flex-col gap-3 rounded-[14px] bg-(--k-hover) p-3.5">
                <span className="text-[15px] font-semibold leading-[21px]">{t.lvVoidQ}</span>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setAsking(false)} disabled={voiding} className={`min-h-12 flex-1 rounded-xl border border-(--k-line) bg-(--k-card) text-[15px] font-semibold ${focus}`}>{t.lvKeep}</button>
                  <button type="button" onClick={() => voidIt(sel.id)} disabled={voiding} aria-busy={voiding} className={`flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#0F2A44] text-[15px] font-bold text-white ${focus}`}>{voiding && <Spinner />}<span>{t.lvVoidYes}</span></button>
                </div>
              </div>
            )}
            <button type="button" onClick={closeSheet} className={`h-[52px] rounded-[14px] bg-[#0F2A44] text-[17px] font-bold text-white ${focus}`}>{t.lvClose}</button>
          </div>
        </div>
      )}
    </div>
  );
}
