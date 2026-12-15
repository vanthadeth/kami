import Image from "next/image";
import { createClient } from "@/lib/supabase/server";
import { AccountMenu } from "./account-menu";
import { liveLanguages, pageStrings } from "@/lib/i18n";
import { HOME_EN, HOME_SHARED, initials } from "./home-strings";
import type { LangId } from "./login/strings";

// The account menu on its own (floating avatar on pages without a top bar).
export async function AccountMenuFor({ lang, theme, fullName, email }: { lang: LangId; theme: "light" | "dark"; fullName: string; email: string }) {
  const t = await pageStrings("home", HOME_EN, lang, HOME_SHARED);
  const languages = await liveLanguages();
  const supabase = await createClient();
  const { data: profile } = await supabase.from("user_profiles").select("kami_id, display_name").maybeSingle();
  const displayName = (profile?.display_name as string | null)?.trim() || fullName || email || t.there;
  return (
    <AccountMenu
      lang={lang} languages={languages} theme={theme} name={displayName} initials={initials(displayName) || "K"}
      kamiId={(profile?.kami_id as string | undefined) ?? ""}
      t={{ account: t.account, openProfile: t.myProfile, preferences: t.preferences, lightMode: t.lightMode, darkMode: t.darkMode, toLight: t.toLight, toDark: t.toDark, language: t.language, security: t.security, helpTranslate: t.helpTranslate, signOut: t.signOut, kamiId: t.kamiId, copy: t.copy, copied: t.copied, opening: t.opening, working: t.working }}
    />
  );
}

// Top bar for signed-in pages: logo, and the account menu (KAMI ID, light/dark, language, sign out).
export async function AppHeader({ lang, theme, fullName, email, center }: { lang: LangId; theme: "light" | "dark"; fullName: string; email: string; center?: React.ReactNode }) {
  const t = await pageStrings("home", HOME_EN, lang, HOME_SHARED);
  const languages = await liveLanguages();
  const supabase = await createClient();
  const { data: profile } = await supabase.from("user_profiles").select("kami_id, display_name").maybeSingle();   // RLS: only your own row
  const displayName = (profile?.display_name as string | null)?.trim() || fullName || email || t.there;
  return (
    <header className="flex h-16 items-center gap-3 border-b border-(--k-line2) bg-(--k-card) px-4 md:px-10">
      <Image src="/icons/icon.svg" alt="KAMI" width={32} height={32} priority />
      {center ?? <span className="flex-1 text-[17px] font-bold tracking-[4px]">KAMI</span>}
      <AccountMenu
        lang={lang} languages={languages} theme={theme} name={displayName} initials={initials(displayName) || "K"}
        kamiId={(profile?.kami_id as string | undefined) ?? ""}
        t={{ account: t.account, openProfile: t.myProfile, preferences: t.preferences, lightMode: t.lightMode, darkMode: t.darkMode, toLight: t.toLight, toDark: t.toDark, language: t.language, security: t.security, helpTranslate: t.helpTranslate, signOut: t.signOut, kamiId: t.kamiId, copy: t.copy, copied: t.copied, opening: t.opening, working: t.working }}
      />
    </header>
  );
}
