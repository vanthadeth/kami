"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { setLanguageLive } from "./actions";
import { LiveStatus, ProgressBar, Spinner } from "@/components/ui";

const focus = "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#00A8FF]";

// One button per language. It opens a small box that asks for a reason, then saves.
export function LanguageStatusButton({ code, name, live }: { code: string; name: string; live: boolean }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(setLanguageLive, { error: null, done: false });
  const box = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { if (open) box.current?.focus(); }, [open]);
  useEffect(() => { if (state.done) setOpen(false); }, [state.done]);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)}
        className={`min-h-11 whitespace-nowrap rounded-xl px-4 text-sm font-semibold ${live ? "border border-(--k-field) bg-(--k-card) text-(--k-text)" : "bg-(--k-btn) text-(--k-btn-text)"} ${focus}`}>
        {live ? "Back to draft" : "Make live"}
      </button>
      {open && (
        <div className="fixed inset-0 z-30 flex items-end justify-center bg-black/50 sm:items-center" onKeyDown={(e) => { if (e.key === "Escape" && !pending) setOpen(false); }}>
          <form action={action} role="dialog" aria-modal="true" aria-labelledby={`lang-${code}`}
            className="flex w-full max-w-md flex-col gap-3 rounded-t-3xl bg-(--k-card) p-5 text-(--k-text) shadow-xl sm:rounded-3xl">
            {pending && <ProgressBar />}
            <LiveStatus>{pending ? "Saving." : state.error ?? ""}</LiveStatus>
            <input type="hidden" name="code" value={code} />
            <input type="hidden" name="live" value={live ? "false" : "true"} />
            <h2 id={`lang-${code}`} className="text-xl font-bold">{live ? `Move ${name} back to draft` : `Make ${name} live`}</h2>
            <p className="text-[15px] text-(--k-muted)">
              {live ? `${name} is removed from the language menu. Nothing is deleted.` : `${name} will show in the language menu for everyone.`}
            </p>
            <label htmlFor={`reason-${code}`} className="text-sm font-semibold">Reason (saved in the platform log)</label>
            <textarea id={`reason-${code}`} ref={box} name="reason" required minLength={3} rows={2} disabled={pending}
              className="rounded-xl border border-(--k-field) bg-(--k-card) p-3 text-base text-(--k-text)" />
            {state.error && <p role="alert" className="kami-shake text-sm text-(--k-danger)">{state.error}</p>}
            <div className="flex justify-end gap-2">
              <button type="button" disabled={pending} onClick={() => setOpen(false)}
                className={`min-h-12 rounded-xl border border-(--k-field) px-5 text-base font-semibold disabled:opacity-60 ${focus}`}>Cancel</button>
              <button type="submit" disabled={pending}
                className={`flex min-h-12 items-center justify-center gap-2 rounded-xl bg-(--k-btn) px-5 text-base font-semibold text-(--k-btn-text) disabled:opacity-60 ${focus}`}>
                {pending ? (<><Spinner /> Saving…</>) : "Confirm"}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
