import { createClient } from "@/lib/supabase/server";
import { AccountMenu } from "./account-menu";
import { TopBar } from "@/components/kit/top-bar";
import { liveLanguages, pageStrings } from "@/lib/i18n";
import { HOME_EN, HOME_SHARED, initials } from "./home-strings";
import type { LangId } from "./login/strings";

type Who = { lang: LangId; theme: "light" | "dark"; fullName: string; email: string; position?: string };

// The account menu with everything it needs: the person's name and KAMI ID, the language list and the text.
async function accountMenu({ lang, theme, fullName, email, position }: Who) {
  const t = await pageStrings("home", HOME_EN, lang, HOME_SHARED);
  const languages = await liveLanguages();
  const supabase = await createClient();
  const { data: profile } = await supabase.from("user_profiles").select("kami_id, display_name").maybeSingle();   // RLS: only your own row
  const displayName = (profile?.display_name as string | null)?.trim() || fullName || email || t.there;
  return (
    <AccountMenu
      lang={lang} languages={languages} theme={theme} name={displayName} initials={initials(displayName) || "K"}
      kamiId={(profile?.kami_id as string | undefined) ?? ""} subtitle={position ?? ""}
      t={{ account: t.account, openProfile: t.myProfile, preferences: t.preferences, lightMode: t.lightMode, darkMode: t.darkMode, toLight: t.toLight, toDark: t.toDark, language: t.language, security: t.security, helpTranslate: t.helpTranslate, signOut: t.signOut, kamiId: t.kamiId, copy: t.copy, copied: t.copied, opening: t.opening, working: t.working }}
    />
  );
}

// The account menu on its own (floating avatar on pages without a top bar).
export async function AccountMenuFor(who: Who) {
  return accountMenu(who);
}

// Top bar for signed-in pages: logo, and the account menu (KAMI ID, light/dark, language, sign out).
export async function AppHeader({ center, ...who }: Who & { center?: React.ReactNode }) {
  return <TopBar center={center}>{await accountMenu(who)}</TopBar>;
}
