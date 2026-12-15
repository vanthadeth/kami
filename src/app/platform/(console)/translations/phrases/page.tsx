import { PendingLink } from "@/components/pending-link";
import { requirePlatformStaff } from "@/lib/platform";
import { createClient } from "@/lib/supabase/server";
import { TranslationTabs } from "../tabs";
import { PhraseRow, type PhraseData } from "./phrase-row";

const focus = "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#00A8FF]";
const FILTERS: [string, string][] = [["all", "All"], ["review", "Needs review"], ["missing", "Missing"], ["suggestions", "Has suggestions"]];
type Params = { lang?: string; group?: string; filter?: string; q?: string };

// Phrases editor: pick a language and a page, filter, search, and edit the text.
export default async function Phrases({ searchParams }: { searchParams: Promise<Params> }) {
  const me = await requirePlatformStaff();
  const allowed = me.permissions.some((p) => p.key === "lang.manage" && p.granted);
  const sp = await searchParams;
  const supabase = await createClient();

  const { data: langList } = allowed ? await supabase.from("languages").select("code, name, native_name").eq("is_source", false).order("sort_order") : { data: [] };
  const langs = langList ?? [];
  const lang = langs.find((l) => l.code === sp.lang)?.code ?? langs[0]?.code ?? "";
  const filter = FILTERS.some((f) => f[0] === sp.filter) ? sp.filter! : "all";
  const q = (sp.q ?? "").trim().slice(0, 100);

  const { data: groupData } = lang ? await supabase.rpc("platform_phrase_group_counts", { p_lang: lang }) : { data: [] };
  const groups = (groupData ?? []) as { group_key: string; label: string; total: number; missing: number; review: number }[];
  const group = groups.find((g) => g.group_key === sp.group)?.group_key ?? groups[0]?.group_key ?? "";
  const { data: rowData } = lang
    ? await supabase.rpc("platform_phrase_rows", { p_lang: lang, p_group: group, p_filter: filter, p_q: q })
    : { data: [] };
  const rows = (rowData ?? []) as (PhraseData & { group_key: string })[];

  const href = (o: Params) => {
    const u = new URLSearchParams();
    const m = { lang, group, filter, ...o } as Params;
    if (m.lang) u.set("lang", m.lang);
    if (m.group) u.set("group", m.group);
    if (m.filter && m.filter !== "all") u.set("filter", m.filter);
    if (m.q) u.set("q", m.q);
    return `/platform/translations/phrases?${u}`;
  };
  const pill = (on: boolean) => `inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-4 text-sm font-semibold ${on ? "bg-(--k-btn) text-(--k-btn-text)" : "border border-(--k-field) bg-(--k-card)"} ${focus}`;

  return (
    <main className="kami-enter mx-auto max-w-5xl px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Translations</h1>
          <p className="mt-1 text-sm text-(--k-muted)">Languages, phrases and suggestions</p>
        </div>
        <PendingLink href="/platform" status="Opening, please wait." iconAt="end" className="inline-flex min-h-11 items-center text-sm text-(--k-muted) underline">← Console</PendingLink>
      </div>
      <TranslationTabs current="phrases" />

      {!allowed ? (
        <p className="mt-4 rounded-xl bg-(--k-card) p-4 text-(--k-muted)">Your role cannot manage translations.</p>
      ) : langs.length === 0 ? (
        <p className="mt-4 rounded-xl bg-(--k-card) p-4 text-(--k-muted)">Add a language first. English is the master text and is changed in the app code.</p>
      ) : (
        <>
          <div className="mt-4 flex flex-col gap-3">
            <nav aria-label="Language" className="flex gap-2 overflow-x-auto pb-1">
              {langs.map((l) => (
                <PendingLink key={l.code} href={href({ lang: l.code, group: "", q: "" })} status="Opening, please wait." iconAt="end" aria-current={l.code === lang ? "page" : undefined} className={pill(l.code === lang)}><span>{l.name} · {l.native_name}</span></PendingLink>
              ))}
            </nav>
            <div className="flex flex-wrap items-center gap-2">
              <nav aria-label="Filter" className="flex gap-2 overflow-x-auto">
                {FILTERS.map(([k, label]) => (
                  <PendingLink key={k} href={href({ filter: k })} status="Opening, please wait." iconAt="end" aria-current={k === filter ? "page" : undefined} className={pill(k === filter)}><span>{label}</span></PendingLink>
                ))}
              </nav>
              <form method="get" action="/platform/translations/phrases" role="search" className="ml-auto flex w-full gap-2 sm:w-auto">
                <input type="hidden" name="lang" value={lang} />
                {filter !== "all" && <input type="hidden" name="filter" value={filter} />}
                <label htmlFor="pq" className="sr-only">Search phrases</label>
                <input id="pq" name="q" type="search" defaultValue={q} placeholder="Search phrases" className="h-11 min-w-0 flex-1 rounded-xl border border-(--k-field) bg-(--k-card) px-3 text-base sm:w-64" />
                <button type="submit" className={`min-h-11 rounded-xl bg-(--k-btn) px-4 text-sm font-semibold text-(--k-btn-text) ${focus}`}>Search</button>
              </form>
            </div>
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-[210px_minmax(0,1fr)]">
            <nav aria-label="Pages" className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
              {groups.map((g) => (
                <PendingLink key={g.group_key} href={href({ group: g.group_key, q: "" })} status="Opening, please wait." iconAt="end"
                  aria-current={!q && g.group_key === group ? "page" : undefined}
                  className={`flex min-h-11 shrink-0 items-center justify-between gap-3 whitespace-nowrap rounded-xl px-3.5 text-sm font-semibold ${!q && g.group_key === group ? "bg-(--k-btn) text-(--k-btn-text)" : "bg-(--k-card)"} ${focus}`}>
                  <span>{g.label}</span>
                  <span className="text-xs font-medium opacity-80">{g.missing + g.review > 0 ? `${g.missing + g.review} to do · ` : ""}{g.total}</span>
                </PendingLink>
              ))}
            </nav>
            <section aria-label="Phrases">
              {q && <p className="mb-2 text-sm text-(--k-muted)">Search results from every page for “{q}”.</p>}
              {rows.length === 0 ? (
                <p className="rounded-2xl bg-(--k-card) p-6 text-center text-(--k-muted)">No phrases match.</p>
              ) : (
                <ul className="overflow-hidden rounded-2xl bg-(--k-card) shadow-sm">
                  {rows.map((r) => <PhraseRow key={`${lang}:${r.key}:${r.source}:${r.text}`} lang={lang} row={r} />)}
                </ul>
              )}
              {rows.length >= 300 && <p className="mt-2 text-sm text-(--k-muted)">Showing the first 300. Search or pick a page to narrow it down.</p>}
            </section>
          </div>
        </>
      )}
    </main>
  );
}
