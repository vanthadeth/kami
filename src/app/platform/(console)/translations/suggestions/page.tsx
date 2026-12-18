import { PendingLink } from "@/components/pending-link";
import { requirePlatformStaff } from "@/lib/platform";
import { createClient } from "@/lib/supabase/server";
import { TranslationTabs } from "../tabs";
import { SuggestionRow, type SuggestionData } from "./suggestion-row";
import { cardClass } from "@/components/kit/card";

// Suggestions queue: what people suggested. Publish makes it the translation; Not now dismisses it.
export default async function Suggestions() {
  const me = await requirePlatformStaff();
  const allowed = me.permissions.some((p) => p.key === "lang.manage" && p.granted);
  const supabase = await createClient();
  const { data } = allowed ? await supabase.rpc("platform_list_suggestions", { p_lang: null }) : { data: [] };
  const rows = (data ?? []) as SuggestionData[];

  return (
    <main className="kami-enter mx-auto max-w-5xl px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Translations</h1>
          <p className="mt-1 text-sm text-(--k-muted)">Languages, phrases and suggestions</p>
        </div>
        <PendingLink href="/platform" status="Opening, please wait." iconAt="end" className="inline-flex min-h-11 items-center text-sm text-(--k-muted) underline">← Console</PendingLink>
      </div>
      <TranslationTabs current="suggestions" />
      {!allowed ? (
        <p className="mt-4 rounded-xl bg-(--k-card) p-4 text-(--k-muted)">Your role cannot manage translations.</p>
      ) : rows.length === 0 ? (
        <p className="mt-4 rounded-2xl bg-(--k-card) p-6 text-center text-(--k-muted)">No suggestions waiting.</p>
      ) : (
        <>
          <p className="mt-4 text-sm text-(--k-muted)">{rows.length} waiting. Sorted by votes.</p>
          <ul className={`mt-2 overflow-hidden ${cardClass("none")}`}>
            {rows.map((r) => <SuggestionRow key={r.id} row={r} />)}
          </ul>
        </>
      )}
    </main>
  );
}
