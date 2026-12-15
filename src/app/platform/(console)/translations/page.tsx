import { PendingLink } from "@/components/pending-link";
import { requirePlatformStaff } from "@/lib/platform";
import { createClient } from "@/lib/supabase/server";
import { LANGUAGE_LIST } from "@/lib/language-list";
import { AddLanguage } from "./add-language";
import { LanguageStatusButton } from "./language-form";
import { TranslationTabs } from "./tabs";

export const maxDuration = 60;   // adding a language translates in batches, each can take a while

// Languages: what is live, how much is translated and reviewed. Staff with lang.manage only.
export default async function Translations() {
  const me = await requirePlatformStaff();
  const allowed = me.permissions.some((p) => p.key === "lang.manage" && p.granted);
  const supabase = await createClient();

  const { data: langs } = allowed
    ? await supabase.from("languages").select("code, name, native_name, status, is_source").order("sort_order")
    : { data: [] };
  const { count: total } = allowed ? await supabase.from("phrases").select("key", { count: "exact", head: true }) : { count: 0 };
  const phraseCount = total ?? 0;

  const rows = await Promise.all((langs ?? []).map(async (l) => {
    if (l.is_source) return { ...l, done: phraseCount, reviewed: phraseCount };
    const [{ count: done }, { count: reviewed }] = await Promise.all([
      supabase.from("translations").select("phrase_key", { count: "exact", head: true }).eq("lang_code", l.code).neq("source", "english_copy"),
      supabase.from("translations").select("phrase_key", { count: "exact", head: true }).eq("lang_code", l.code).in("source", ["admin", "community"]),
    ]);
    return { ...l, done: done ?? 0, reviewed: reviewed ?? 0 };
  }));
  const pct = (n: number) => (phraseCount ? Math.round((n / phraseCount) * 100) : 0);

  return (
    <main className="kami-enter mx-auto max-w-5xl px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Translations</h1>
          <p className="mt-1 text-sm text-(--k-muted)">Languages, phrases and suggestions</p>
        </div>
        <PendingLink href="/platform" status="Opening, please wait." iconAt="end" className="inline-flex min-h-11 items-center text-sm text-(--k-muted) underline">← Console</PendingLink>
      </div>
      <TranslationTabs current="languages" />
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Languages</h2>
        {allowed && <AddLanguage total={phraseCount} options={LANGUAGE_LIST.filter((o) => !(langs ?? []).some((l) => l.code === o[0]))} />}
      </div>

      {!allowed ? (
        <p className="mt-4 rounded-xl bg-(--k-card) p-4 text-(--k-muted)">Your role cannot manage translations.</p>
      ) : (
        <ul className="mt-4 flex flex-col gap-3">
          {rows.map((l) => (
            <li key={l.code} className="flex flex-col gap-3 rounded-2xl bg-(--k-card) p-4 shadow-sm sm:flex-row sm:items-center">
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="text-lg font-bold">{l.name}</span>
                <span className="text-sm text-(--k-muted)">{l.native_name}</span>
              </div>
              <span className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${l.is_source ? "bg-(--k-line2)" : l.status === "live" ? "bg-(--k-ok-bg) text-(--k-ok-text)" : "bg-amber-100 text-amber-900"}`}>
                {l.is_source ? "Source" : l.status === "live" ? "Live" : "Draft"}
              </span>
              <Meter label="Translated" value={`${l.done} / ${phraseCount}`} percent={pct(l.done)} />
              <Meter label="Reviewed" value={`${pct(l.reviewed)}%`} percent={pct(l.reviewed)} green />
              <div className="flex sm:w-40 sm:justify-end">
                {l.is_source
                  ? <span className="text-xs text-(--k-muted)">English is the master text and lives in the app code.</span>
                  : <LanguageStatusButton code={l.code} name={l.name} live={l.status === "live"} />}
              </div>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-4 text-sm text-(--k-muted)">A draft language is visible to staff only. Editing phrases and suggestions come in the next steps.</p>
    </main>
  );
}

function Meter({ label, value, percent, green }: { label: string; value: string; percent: number; green?: boolean }) {
  return (
    <div className="flex flex-col gap-1.5 sm:w-36">
      <div className="flex justify-between text-sm"><span className="text-(--k-muted)">{label}</span><span>{value}</span></div>
      <div className="h-2 overflow-hidden rounded bg-(--k-line2)" role="img" aria-label={`${label}: ${percent}%`}>
        <div className={`h-full rounded ${green ? "bg-[#22C55E]" : "bg-[#00A8FF]"}`} style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
