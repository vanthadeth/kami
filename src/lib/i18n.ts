import { createClient as createSupabase } from "@supabase/supabase-js";
import { unstable_cache } from "next/cache";
import { FALLBACK_LANGUAGES, type LanguageOption } from "@/app/login/strings";

// Page text from the database.
// English is the master text and lives in the code, so English never needs the database.
// Other languages come from the translations table. Anything missing, or the database
// being unreachable, falls back to the English text, so a page never breaks.

export const I18N_CACHE_TAG = "i18n";

type Flat = Record<string, string>;

// All live translations of one language for the given groups, keyed "group.name".
// Cached for 5 minutes; publishing in the console clears it early (revalidateTag).
const loadGroups = unstable_cache(
  async (lang: string, groups: string[]): Promise<Flat> => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (!url || !key) return {};
    // No session needed: live translations are public, and a cookie-free client can be cached.
    const db = createSupabase(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data, error } = await db
      .from("translations")
      .select("phrase_key, text, phrases!inner(group_key)")
      .eq("lang_code", lang)
      .in("phrases.group_key", groups);
    if (error) throw error; // not cached; the caller falls back to English
    return Object.fromEntries((data ?? []).map((r) => [r.phrase_key, r.text]));
  },
  ["i18n-groups"],
  { revalidate: 300, tags: [I18N_CACHE_TAG] },
);

// Page text: strings, or lists and groups of strings (genders, months...).
// Text the app fills in uses {name} placeholders: fill(t.title, { biz }).
// Define English objects without "as const", so their types are plain strings.
type Text = string | Text[] | { [k: string]: Text };

/**
 * Returns the page's strings in `lang`.
 * `english` is the page's English strings object. Nested entries map to database keys
 * joined with "_": genders.male -> "profile.genders_male", months[0] -> "profile.months_0".
 * `shared` maps such a key (without the group) to its Common phrase, for shared words.
 */
export async function pageStrings<T extends object>(
  group: string,
  english: T,
  lang: string,
  shared: Record<string, string> = {},
): Promise<T> {
  if (lang === "en") return english;
  let found: Flat = {};
  try {
    found = await loadGroups(lang, [group, "common"].sort());
  } catch (e) {
    console.error(`[i18n] could not load ${lang}/${group}, showing English`, e);
  }
  const walk = (v: Text, key: string): Text => {
    if (typeof v === "string") return found[shared[key] ?? `${group}.${key}`] || v;
    if (Array.isArray(v)) return v.map((x, i) => walk(x, `${key}_${i}`));
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x, key ? `${key}_${k}` : k)]));
  };
  return walk(english as Text, "") as T;
}

// The live languages for the globe menu, in the order set in the console.
const loadLive = unstable_cache(
  async (): Promise<LanguageOption[]> => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (!url || !key) return FALLBACK_LANGUAGES;
    const db = createSupabase(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data, error } = await db.from("languages").select("code, name, native_name").eq("status", "live").order("sort_order").order("code");
    if (error) throw error;
    return (data ?? []).map((l) => ({ id: l.code, label: l.native_name === l.name ? l.name : `${l.native_name} (${l.name})` }));
  },
  ["i18n-languages"],
  { revalidate: 300, tags: [I18N_CACHE_TAG] },
);

export async function liveLanguages(): Promise<LanguageOption[]> {
  try {
    const list = await loadLive();
    return list.length ? list : FALLBACK_LANGUAGES;
  } catch (e) {
    console.error("[i18n] could not load languages, showing the default list", e);
    return FALLBACK_LANGUAGES;
  }
}
