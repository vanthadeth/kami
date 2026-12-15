"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { PendingLink } from "@/components/pending-link";
import { Select } from "@/components/select";
import { LiveStatus, ProgressBar, Spinner } from "@/components/ui";
import { fill } from "@/lib/fill";
import { createClient } from "@/lib/supabase/client";
import type { LanguageOption } from "../login/strings";
import type { TranslateStrings } from "./translate-strings";

export type PhraseRow = { key: string; english: string; current: string; sent: boolean };
export type VoteRow = { id: string; key: string; english: string; current: string; text: string; up: number; down: number; mine: number };
export type MineRow = { id: string; key: string; english: string; text: string; status: "open" | "published" | "dismissed"; up: number; down: number };

const focus = "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#00A8FF]";
const card = "flex flex-col gap-3 rounded-2xl border border-(--k-line) bg-(--k-card) p-4";
const btn = `inline-flex h-11 items-center justify-center gap-2 rounded-xl px-4 text-[15px] font-semibold disabled:opacity-60 ${focus}`;
const chipBase = "inline-flex h-[22px] items-center rounded-full px-2 text-xs font-semibold";

export function TranslateView({ t, langs, target, tab, groups, group, phrases, votes, mine }: {
  t: TranslateStrings; langs: LanguageOption[]; target: string; tab: "suggest" | "vote" | "mine";
  groups: { key: string; label: string }[]; group: string; phrases: PhraseRow[]; votes: VoteRow[]; mine: MineRow[];
}) {
  const router = useRouter();
  const [moving, startMove] = useTransition();
  const [busy, setBusy] = useState<string | null>(null);   // the row being saved: everything else is locked
  const [msg, setMsg] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const locked = busy !== null || moving;

  const go = (p: { lang?: string; group?: string; tab?: string }) => {
    const q = new URLSearchParams({ lang: p.lang ?? target, tab: p.tab ?? tab });
    const g = p.group ?? (p.lang ? "" : group);
    if (g) q.set("group", g);
    startMove(() => router.push(`/translate?${q.toString()}`));
  };

  async function run(id: string, work: () => PromiseLike<{ error: unknown }>, ok: string, after?: () => void) {
    if (locked) return;
    setBusy(id); setMsg("");
    const { error } = await work();
    setBusy(null);
    setMsg(error ? t.failed : ok);
    if (!error) { after?.(); router.refresh(); }
  }
  const send = (key: string) => run(key,
    () => createClient().rpc("suggest_translation", { p_key: key, p_lang: target, p_text: draft }),
    t.thanks, () => { setEditing(null); setDraft(""); });
  const vote = (r: VoteRow, v: 1 | -1) => run(r.id,
    () => createClient().rpc("vote_translation", { p_suggestion: r.id, p_value: r.mine === v ? 0 : v }), t.voteSaved);

  const published = mine.filter((r) => r.status === "published").length;
  const tabs: [typeof tab, string][] = [["suggest", t.tSuggest], ["vote", t.tVote], ["mine", t.tMine]];
  const statusChip = (s: MineRow["status"]) => s === "published"
    ? <span className={`${chipBase} bg-(--k-ok-bg) text-(--k-ok-text)`}>{t.stOk}</span>
    : s === "open" ? <span className={`${chipBase} bg-(--k-tint) text-(--k-link)`}>{t.stWait}</span>
    : <span className={`${chipBase} bg-(--k-chip) text-(--k-muted)`}>{t.stNo}</span>;

  return (
    <div className="kami-enter flex flex-col gap-5">
      {(locked) && <ProgressBar />}
      <LiveStatus>{locked ? t.working : msg}</LiveStatus>
      <PendingLink href="/" status={t.opening} className={`flex min-h-11 w-fit items-center gap-1 rounded-lg text-[15px] font-semibold text-(--k-link) ${focus}`}>
        <span>{t.back}</span>
      </PendingLink>
      <div className="flex flex-col gap-1">
        <h1 className="text-[26px] font-bold leading-[34px]">{t.title}</h1>
        <p className="text-[15px] text-(--k-muted)">{t.intro}</p>
      </div>

      {!target ? <p className={`${card} text-[15px] text-(--k-muted)`}>{t.noLanguages}</p> : (
        <>
          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold text-(--k-muted)">{t.langLabel}</span>
            <Select ariaLabel={t.langLabel} value={target} disabled={locked}
              options={langs.map((l) => ({ value: l.id, label: l.label }))} onChange={(v) => go({ lang: v })} />
          </div>

          <div role="tablist" className="flex gap-1 rounded-xl bg-(--k-chip) p-1">
            {tabs.map(([id, label]) => (
              <button key={id} role="tab" aria-selected={tab === id} disabled={locked} onClick={() => tab !== id && go({ tab: id })}
                className={`h-10 flex-1 rounded-lg px-2 text-[15px] font-semibold disabled:opacity-60 ${focus} ${tab === id ? "bg-(--k-card) text-(--k-text) shadow-sm" : "text-(--k-muted)"}`}>
                {label}
              </button>
            ))}
          </div>

          {tab === "suggest" && (
            <>
              <div className="flex flex-col gap-1.5">
                <span className="text-sm font-semibold text-(--k-muted)">{t.pageLabel}</span>
                <Select ariaLabel={t.pageLabel} value={group} disabled={locked}
                  options={groups.map((g) => ({ value: g.key, label: g.label }))} onChange={(v) => go({ group: v })} />
              </div>
              <ul className="flex flex-col gap-3">
                {phrases.map((p) => (
                  <li key={p.key} className={card}>
                    <div className="flex flex-col gap-0.5"><span className="text-xs font-semibold text-(--k-muted)">{t.english}</span><span className="text-[15px]">{p.english}</span></div>
                    <div className="flex flex-col gap-0.5"><span className="text-xs font-semibold text-(--k-muted)">{t.now}</span><span className="text-[15px] font-semibold">{p.current}</span></div>
                    {p.sent ? <span className={`${chipBase} w-fit bg-(--k-tint) text-(--k-link)`}>{t.sent}</span>
                      : editing === p.key ? (
                        <div className="flex flex-col gap-2">
                          <label className="text-sm font-semibold" htmlFor={`s-${p.key}`}>{t.yours}</label>
                          <textarea id={`s-${p.key}`} value={draft} maxLength={1000} rows={2} onChange={(e) => setDraft(e.target.value)}
                            className={`w-full rounded-xl border border-(--k-field) bg-(--k-card) px-3 py-2 text-base text-(--k-text) ${focus}`} />
                          <div className="flex gap-2">
                            <button type="button" disabled={locked || !draft.trim()} onClick={() => send(p.key)} className={`${btn} bg-(--k-btn) text-(--k-btn-text)`}>
                              {busy === p.key && <Spinner />}{t.send}
                            </button>
                            <button type="button" disabled={locked} onClick={() => setEditing(null)} className={`${btn} border border-(--k-field)`}>{t.cancel}</button>
                          </div>
                        </div>
                      ) : (
                        <button type="button" disabled={locked} onClick={() => { setEditing(p.key); setDraft(""); }}
                          className={`${btn} w-fit border border-(--k-field)`}>{t.change}</button>
                      )}
                  </li>
                ))}
              </ul>
            </>
          )}

          {tab === "vote" && (
            votes.length === 0 ? <p className={`${card} text-[15px] text-(--k-muted)`}>{t.emptyVote}</p> : (
              <>
                <p className="text-[15px] text-(--k-muted)">{t.voteIntro}</p>
                <ul className="flex flex-col gap-3">
                  {votes.map((r) => (
                    <li key={r.id} className={card}>
                      <div className="flex flex-col gap-0.5"><span className="text-xs font-semibold text-(--k-muted)">{t.english}</span><span className="text-[15px]">{r.english}</span></div>
                      <div className="flex flex-col gap-0.5"><span className="text-xs font-semibold text-(--k-muted)">{t.now}</span><span className="text-[15px]">{r.current}</span></div>
                      <div className="flex flex-col gap-0.5"><span className="text-xs font-semibold text-(--k-muted)">{t.suggested}</span><span className="text-[15px] font-semibold">{r.text}</span></div>
                      <span className="text-sm text-(--k-muted)">{fill(t.votes, { a: r.up, b: r.down })}</span>
                      <div className="flex gap-2">
                        {([[1, t.better], [-1, t.notBetter]] as [1 | -1, string][]).map(([v, label]) => (
                          <button key={v} type="button" aria-pressed={r.mine === v} disabled={locked} onClick={() => vote(r, v)}
                            className={`${btn} flex-1 border ${r.mine === v ? "border-(--k-btn) bg-(--k-tint) text-(--k-text)" : "border-(--k-field)"}`}>
                            {busy === r.id && r.mine !== v && <Spinner />}{label}
                          </button>
                        ))}
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            )
          )}

          {tab === "mine" && (
            mine.length === 0 ? <p className={`${card} text-[15px] text-(--k-muted)`}>{t.emptyMine}</p> : (
              <>
                <p className="text-sm text-(--k-muted)">{fill(t.stat, { a: mine.length, b: published })}</p>
                <ul className="flex flex-col gap-3">
                  {mine.map((r) => (
                    <li key={r.id} className={card}>
                      <div className="flex items-center justify-between gap-2"><span className="text-sm text-(--k-muted)">{r.english}</span>{statusChip(r.status)}</div>
                      <span className="text-[15px] font-semibold">{r.text}</span>
                      <span className="text-sm text-(--k-muted)">{fill(t.votes, { a: r.up, b: r.down })}</span>
                    </li>
                  ))}
                </ul>
              </>
            )
          )}
        </>
      )}
    </div>
  );
}
