"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { I18N_CACHE_TAG } from "@/lib/i18n";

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
