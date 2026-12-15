import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AppHeader } from "../app-header";
import { LANG_COOKIE, THEME_COOKIE, parseLang, parseTheme } from "../login/strings";
import { ErrorsProvider } from "@/lib/errors-provider";
import { liveLanguages, pageStrings } from "@/lib/i18n";
import { TRANSLATE_EN, TRANSLATE_SHARED } from "./translate-strings";
import { TranslateView, type MineRow, type PhraseRow, type VoteRow } from "./translate-view";

type Params = { lang?: string; group?: string; tab?: string };

// Help translate: any signed-in person can suggest better text and vote on other people's suggestions.
export default async function TranslatePage({ searchParams }: { searchParams: Promise<Params> }) {
  const sp = await searchParams;
  const jar = await cookies();
  const lang = parseLang(jar.get(LANG_COOKIE)?.value);
  const theme = parseTheme(jar.get(THEME_COOKIE)?.value);
  const t = await pageStrings("translate", TRANSLATE_EN, lang, TRANSLATE_SHARED);
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const langs = (await liveLanguages()).filter((l) => l.id !== "en");
  const target = langs.find((l) => l.id === sp.lang) ?? langs.find((l) => l.id === lang) ?? langs[0] ?? null;
  const tab = sp.tab === "vote" || sp.tab === "mine" ? sp.tab : "suggest";
  const name = (user.user_metadata?.full_name as string | undefined) ?? "";

  let groups: { key: string; label: string }[] = [];
  let group = "";
  let phrases: PhraseRow[] = [];
  let votes: VoteRow[] = [];
  let mine: MineRow[] = [];
  if (target) {
    const [g, m] = await Promise.all([
      supabase.from("phrase_groups").select("key, label").order("sort_order").order("key"),
      supabase.rpc("my_translation_suggestions", { p_lang: target.id }),
    ]);
    groups = (g.data ?? []) as { key: string; label: string }[];
    group = groups.find((x) => x.key === sp.group)?.key ?? groups[0]?.key ?? "";
    mine = ((m.data ?? []) as { id: string; phrase_key: string; english: string; text: string; status: string; up: number; down: number }[])
      .map((r) => ({ id: r.id, key: r.phrase_key, english: r.english, text: r.text, status: r.status as MineRow["status"], up: r.up, down: r.down }));
    if (tab === "suggest" && group) {
      const { data } = await supabase.from("phrases").select("key, english, translations(lang_code, text)").eq("group_key", group).order("key");
      const open = new Set(mine.filter((r) => r.status === "open").map((r) => r.key));
      phrases = ((data ?? []) as { key: string; english: string; translations: { lang_code: string; text: string }[] }[]).map((r) => ({
        key: r.key, english: r.english, current: r.translations.find((x) => x.lang_code === target.id)?.text ?? r.english, sent: open.has(r.key),
      }));
    }
    if (tab === "vote") {
      const { data } = await supabase.rpc("list_translation_suggestions", { p_lang: target.id });
      votes = ((data ?? []) as { id: string; phrase_key: string; english: string; current_text: string; text: string; up: number; down: number; my_vote: number }[])
        .map((r) => ({ id: r.id, key: r.phrase_key, english: r.english, current: r.current_text, text: r.text, up: r.up, down: r.down, mine: r.my_vote }));
    }
  }

  return (
    <main data-theme={theme} lang={lang} className="flex min-h-dvh flex-col bg-(--k-bg) text-(--k-text)">
      <AppHeader lang={lang} theme={theme} fullName={name} email={user.email ?? ""} />
      <div className="mx-auto w-full max-w-[720px] flex-1 px-4 pb-12 pt-6 md:px-10">
        <ErrorsProvider lang={lang}>
          <TranslateView t={t} langs={langs} target={target?.id ?? ""} tab={tab} groups={groups} group={group} phrases={phrases} votes={votes} mine={mine} />
        </ErrorsProvider>
      </div>
    </main>
  );
}
