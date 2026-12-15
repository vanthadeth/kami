"use client";

import { useState, useTransition } from "react";
import { savePhrase } from "../actions";
import { LiveStatus, Spinner } from "@/components/ui";

const focus = "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#00A8FF]";
export type PhraseData = { key: string; english: string; note: string | null; text: string | null; source: string | null };

// One phrase: English on the left, the text in this language on the right. Leaving the box saves.
export function PhraseRow({ lang, row }: { lang: string; row: PhraseData }) {
  const [value, setValue] = useState(row.text ?? "");
  const [msg, setMsg] = useState<"" | "saved" | "error">("");
  const [pending, start] = useTransition();
  const state = !row.text || row.source === "english_copy" ? "missing" : row.source === "machine" ? "machine" : "reviewed";

  function save(text: string) {
    setMsg("");
    start(async () => { const r = await savePhrase(lang, row.key, text); setMsg(r.error ? "error" : "saved"); });
  }
  const chip = state === "reviewed" ? "bg-(--k-ok-bg) text-(--k-ok-text)" : state === "machine" ? "bg-(--k-tint) text-(--k-link)" : "bg-amber-100 text-amber-900";

  return (
    <li className="grid gap-3 border-t border-(--k-line2) p-4 first:border-t-0 md:grid-cols-[1fr_1.3fr] md:items-start">
      <div className="min-w-0">
        <p className="font-mono text-[11px] text-(--k-muted)">{row.key}</p>
        <p className="mt-0.5 text-[15px] leading-snug">{row.english}</p>
        {row.note && <p className="mt-1 text-xs text-(--k-muted)">{row.note}</p>}
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor={`p-${row.key}`} className="sr-only">{row.key}</label>
        <textarea id={`p-${row.key}`} rows={2} value={value} placeholder={row.english} disabled={pending}
          onChange={(e) => { setValue(e.target.value); setMsg(""); }}
          onBlur={() => { if (value.trim() !== (row.text ?? "").trim()) save(value); }}
          className="w-full resize-y rounded-xl border border-(--k-field) bg-(--k-card) p-3 text-base text-(--k-text) disabled:opacity-60" />
        <div className="flex flex-wrap items-center gap-2">
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${chip}`}>
            {state === "reviewed" ? "Reviewed" : state === "machine" ? "Machine" : "English shown"}
          </span>
          {state === "machine" && !pending && (
            <button type="button" onClick={() => save(value)} className={`min-h-11 rounded-lg border border-(--k-field) px-3 text-sm font-semibold ${focus}`}>Looks good</button>
          )}
          {pending && <span className="flex items-center gap-1.5 text-sm text-(--k-muted)"><Spinner /> Saving…</span>}
          {msg === "saved" && <span className="kami-fade text-sm text-(--k-ok-text)">Saved in the platform log.</span>}
          {msg === "error" && <span role="alert" className="kami-shake text-sm text-(--k-danger)">Could not save. Try again.</span>}
          <LiveStatus>{pending ? "Saving." : msg === "saved" ? "Saved." : msg === "error" ? "Could not save." : ""}</LiveStatus>
        </div>
      </div>
    </li>
  );
}
