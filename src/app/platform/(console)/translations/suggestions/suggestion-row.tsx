"use client";

import { useState, useTransition } from "react";
import { decideSuggestion } from "../actions";
import { LiveStatus, Spinner } from "@/components/ui";

const focus = "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#00A8FF]";
export type SuggestionData = {
  id: string; phrase_key: string; lang_code: string; english: string; current_text: string | null; text: string;
  author: string; up: number; down: number;
};

// One suggestion: what it says now, what is suggested, the votes, and Publish or Not now.
export function SuggestionRow({ row }: { row: SuggestionData }) {
  const [pending, start] = useTransition();
  const [which, setWhich] = useState<"publish" | "dismiss" | null>(null);
  const [error, setError] = useState("");

  function decide(publish: boolean) {
    setError(""); setWhich(publish ? "publish" : "dismiss");
    start(async () => { const r = await decideSuggestion(row.id, publish); if (r.error) setError(r.error); setWhich(null); });
  }
  return (
    <li className="flex flex-col gap-3 border-t border-(--k-line2) p-4 first:border-t-0">
      <LiveStatus>{pending ? "Working, please wait." : error}</LiveStatus>
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-[11px] text-(--k-muted)">{row.phrase_key}</span>
        <span className="rounded-full bg-(--k-tint) px-2 py-0.5 text-xs font-semibold text-(--k-link)">{row.lang_code}</span>
        <span className="text-xs text-(--k-muted)">by {row.author} · {row.up} better · {row.down} not better</span>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        <div><p className="text-xs font-semibold text-(--k-muted)">English</p><p className="text-[15px]">{row.english}</p></div>
        <div><p className="text-xs font-semibold text-(--k-muted)">Now</p><p className="text-[15px]">{row.current_text ?? row.english}</p></div>
        <div><p className="text-xs font-semibold text-(--k-muted)">Suggested</p><p className="text-[15px] font-semibold">{row.text}</p></div>
      </div>
      {error && <p role="alert" className="text-sm text-(--k-danger)">{error}</p>}
      <div className="flex gap-2">
        <button type="button" disabled={pending} onClick={() => decide(true)}
          className={`inline-flex min-h-11 items-center gap-2 rounded-xl bg-(--k-btn) px-4 text-[15px] font-semibold text-(--k-btn-text) disabled:opacity-60 ${focus}`}>
          {which === "publish" && <Spinner />}Publish
        </button>
        <button type="button" disabled={pending} onClick={() => decide(false)}
          className={`inline-flex min-h-11 items-center gap-2 rounded-xl border border-(--k-field) px-4 text-[15px] font-semibold disabled:opacity-60 ${focus}`}>
          {which === "dismiss" && <Spinner />}Not now
        </button>
      </div>
    </li>
  );
}
