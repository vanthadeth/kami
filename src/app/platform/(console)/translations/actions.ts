"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { I18N_CACHE_TAG } from "@/lib/i18n";
import { LANGUAGE_LIST } from "@/lib/language-list";
import { translatePhrases, type PhraseIn } from "@/lib/translate";

export type LanguageState = { error: string | null; done: boolean };

// Make a language live, or send it back to draft. The database checks lang.manage and writes
// the reason to the platform log.
export async function setLanguageLive(_prev: LanguageState, formData: FormData): Promise<LanguageState> {
  const code = String(formData.get("code") ?? "");
  const live = formData.get("live") === "true";
  const reason = String(formData.get("reason") ?? "").trim();
  if (reason.length < 3) return { error: "Write a reason (at least 3 letters).", done: false };

  const supabase = await createClient();
  const { error } = await supabase.rpc("platform_set_language_status", { p_code: code, p_live: live, p_reason: reason });
  if (error) return { error: "You cannot make this change, or it is already done.", done: false };
  revalidateTag(I18N_CACHE_TAG);   // the language menu reads live languages from a cache
  revalidatePath("/platform/translations");
  return { error: null, done: true };
}

export type AddState = { error: string | null };
export type BatchState = { error: string | null; remaining: number; saved: number; kept: number };

// Create the language as a draft. The log gets the reason.
export async function addLanguage(code: string, reason: string): Promise<AddState> {
  const entry = LANGUAGE_LIST.find((l) => l[0] === code);
  if (!entry) return { error: "Pick a language from the list." };
  if (reason.trim().length < 3) return { error: "Write a reason (at least 3 letters)." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("platform_add_language", { p_code: entry[0], p_name: entry[1], p_native_name: entry[2], p_reason: reason.trim() });
  if (error) return { error: error.code === "23505" ? "That language is already added." : "You cannot add a language." };
  revalidatePath("/platform/translations");
  return { error: null };
}

const BATCH = 30;

// Translate the next batch of phrases that have no text yet in this language, and save it.
// The console calls this until nothing remains; running it again after a failure just continues.
export async function translateNext(code: string, reason: string): Promise<BatchState> {
  const fail = (error: string, remaining = 0): BatchState => ({ error, remaining, saved: 0, kept: 0 });
  if (reason.trim().length < 3) return fail("Write a reason (at least 3 letters).");
  const supabase = await createClient();
  const { data: lang } = await supabase.from("languages").select("name, native_name, is_source").eq("code", code).maybeSingle();
  if (!lang || lang.is_source) return fail("That language is not available.");

  const { data: todo, error } = await supabase.rpc("platform_untranslated_phrases", { p_code: code, p_limit: BATCH });
  if (error) return fail("You cannot change translations.");
  const phrases = (todo ?? []) as PhraseIn[];
  if (phrases.length === 0) return { error: null, remaining: 0, saved: 0, kept: 0 };

  let out;
  try {
    out = await translatePhrases(phrases, lang.name, lang.native_name);
  } catch (e) {
    const { data: n } = await supabase.rpc("platform_untranslated_count", { p_code: code });
    return fail(e instanceof Error ? e.message : "Translation failed. Try again.", Number(n ?? 0));
  }
  const { error: saveErr } = await supabase.rpc("platform_save_translations", { p_code: code, p_items: out, p_reason: `Machine translation: ${reason.trim()}` });
  const { data: left } = await supabase.rpc("platform_untranslated_count", { p_code: code });
  if (saveErr) return fail("The translations could not be saved. Try again.", Number(left ?? 0));
  if (Number(left ?? 0) === 0) revalidatePath("/platform/translations");
  return { error: null, remaining: Number(left ?? 0), saved: out.length, kept: out.filter((o) => o.source === "english_copy").length };
}

// Save one phrase's text from the Phrases editor. Empty text removes it (English shows again).
export async function savePhrase(lang: string, key: string, text: string): Promise<AddState> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("platform_save_phrase", { p_lang: lang, p_key: key, p_text: text });
  if (error) return { error: "You cannot save this, or the language is missing." };
  revalidateTag(I18N_CACHE_TAG);   // pages read translations from a cache
  revalidatePath("/platform/translations/phrases");
  return { error: null };
}

// Publish a suggestion (it becomes the translation) or dismiss it. The database checks lang.manage and logs it.
export async function decideSuggestion(id: string, publish: boolean): Promise<AddState> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("platform_decide_suggestion", { p_id: id, p_publish: publish });
  if (error) return { error: "You cannot do this, or someone already decided it." };
  revalidateTag(I18N_CACHE_TAG);   // a published suggestion changes the page text
  revalidatePath("/platform/translations/suggestions");
  return { error: null };
}
