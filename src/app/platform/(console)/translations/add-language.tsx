"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { addLanguage, translateNext } from "./actions";
import { LiveStatus, ProgressBar, Spinner } from "@/components/ui";

const focus = "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#00A8FF]";
type Step = "pick" | "check" | "work" | "done";

// "Add language": pick one, check, then Claude translates every phrase in batches.
// The new language stays a draft. A failed batch can be retried and carries on where it stopped.
export function AddLanguage({ options, total }: { options: [string, string, string][]; total: number }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>("pick");
  const [q, setQ] = useState("");
  const [pick, setPick] = useState<[string, string, string] | null>(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [left, setLeft] = useState(total);
  const [kept, setKept] = useState(0);
  const created = useRef(false);
  const busy = step === "work";

  const shown = options.filter((o) => { const s = q.trim().toLowerCase(); return !s || o[1].toLowerCase().includes(s) || o[2].toLowerCase().includes(s); });

  function reset() { setStep("pick"); setQ(""); setPick(null); setReason(""); setError(null); setLeft(total); setKept(0); created.current = false; }
  function close() { if (busy) return; const refresh = step === "done" || created.current; setOpen(false); reset(); if (refresh) router.refresh(); }

  async function start() {
    if (!pick || reason.trim().length < 3) { setError("Write a reason (at least 3 letters)."); return; }
    setError(null); setStep("work");
    if (!created.current) {
      const r = await addLanguage(pick[0], reason);
      if (r.error) { setError(r.error); setStep("check"); return; }
      created.current = true;
    }
    for (;;) {
      const r = await translateNext(pick[0], reason);
      setLeft(r.remaining); setKept((k) => k + r.kept);
      if (r.error) { setError(r.error); setStep("check"); return; }
      if (r.remaining === 0) break;
    }
    setStep("done");
  }

  const done = total - left;
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={`min-h-11 rounded-xl bg-(--k-btn) px-5 text-sm font-semibold text-(--k-btn-text) ${focus}`}>Add language</button>
      {open && (
        <div className="fixed inset-0 z-30 flex items-end justify-center bg-black/50 sm:items-center" onKeyDown={(e) => { if (e.key === "Escape") close(); }}>
          <div role="dialog" aria-modal="true" aria-labelledby="addlang-h" className="flex max-h-[92dvh] w-full max-w-lg flex-col gap-3 overflow-y-auto rounded-t-3xl bg-(--k-card) p-5 text-(--k-text) shadow-xl sm:rounded-3xl">
            {busy && <ProgressBar />}
            <LiveStatus>{busy ? `Translating. ${done} of ${total} phrases.` : error ?? ""}</LiveStatus>
            <div className="flex items-center justify-between gap-3">
              <h2 id="addlang-h" className="text-xl font-bold">
                {step === "pick" ? "Choose a language" : step === "check" ? "Check and start" : step === "work" ? "Translating…" : `${pick?.[1]} is ready as a draft`}
              </h2>
              <button type="button" onClick={close} disabled={busy} aria-label="Close" className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-(--k-line2) disabled:opacity-40 ${focus}`}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12 M18 6L6 18" /></svg>
              </button>
            </div>

            {step === "pick" && (
              <>
                <label htmlFor="langsearch" className="sr-only">Search languages</label>
                <input id="langsearch" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search languages"
                  className="h-12 rounded-xl border border-(--k-field) bg-(--k-card) px-3.5 text-base" />
                <div className="flex max-h-[300px] flex-col gap-2 overflow-y-auto">
                  {shown.map((o) => (
                    <button key={o[0]} type="button" aria-pressed={pick?.[0] === o[0]} onClick={() => setPick(o)}
                      className={`flex min-h-12 items-center justify-between gap-3 rounded-xl px-3.5 text-left text-base ${pick?.[0] === o[0] ? "border-2 border-(--k-btn) bg-(--k-tint)" : "border border-(--k-field)"} ${focus}`}>
                      <span className="font-semibold">{o[1]}</span><span className="text-(--k-muted)">{o[2]}</span>
                    </button>
                  ))}
                  {shown.length === 0 && <p className="py-2 text-sm text-(--k-muted)">No language matches.</p>}
                </div>
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={close} className={`min-h-12 rounded-xl border border-(--k-field) px-5 text-base font-semibold ${focus}`}>Cancel</button>
                  <button type="button" disabled={!pick} onClick={() => { setError(null); setStep("check"); }}
                    className={`min-h-12 rounded-xl bg-(--k-btn) px-5 text-base font-semibold text-(--k-btn-text) disabled:opacity-40 ${focus}`}>Next</button>
                </div>
              </>
            )}

            {step === "check" && pick && (
              <>
                <p className="rounded-xl bg-(--k-tint) p-3.5 text-[15px] leading-relaxed">Claude will translate all {total} phrases into {pick[1]}. Words it cannot translate stay in English.</p>
                <p className="text-sm text-(--k-muted)">The new language starts as a draft. Only staff can see it until you make it live.</p>
                <label htmlFor="addreason" className="text-sm font-semibold">Reason (saved in the platform log)</label>
                <textarea id="addreason" value={reason} onChange={(e) => setReason(e.target.value)} rows={2}
                  className="rounded-xl border border-(--k-field) bg-(--k-card) p-3 text-base" />
                {error && <p role="alert" className="kami-shake text-sm text-(--k-danger)">{error}</p>}
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setStep("pick")} disabled={created.current} className={`min-h-12 rounded-xl border border-(--k-field) px-5 text-base font-semibold disabled:opacity-40 ${focus}`}>Back</button>
                  <button type="button" onClick={start} disabled={reason.trim().length < 3}
                    className={`min-h-12 rounded-xl bg-(--k-btn) px-5 text-base font-semibold text-(--k-btn-text) disabled:opacity-40 ${focus}`}>{created.current ? "Try again" : "Start translating"}</button>
                </div>
              </>
            )}

            {step === "work" && (
              <div className="flex flex-col gap-3 py-3">
                <div className="h-3 overflow-hidden rounded-md bg-(--k-line2)" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done}>
                  <div className="h-full rounded-md bg-[#00A8FF] transition-[width]" style={{ width: `${total ? Math.round((done / total) * 100) : 0}%` }} />
                </div>
                <p className="flex items-center gap-2 text-sm text-(--k-muted)"><Spinner /> {done} of {total} phrases</p>
              </div>
            )}

            {step === "done" && (
              <>
                <p className="rounded-xl bg-(--k-ok-bg) p-3.5 text-[15px] leading-relaxed text-(--k-ok-text)">{total - kept} phrases translated. {kept} kept in English.</p>
                <div className="flex justify-end"><button type="button" onClick={close} className={`min-h-12 rounded-xl bg-(--k-btn) px-6 text-base font-semibold text-(--k-btn-text) ${focus}`}>Done</button></div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
