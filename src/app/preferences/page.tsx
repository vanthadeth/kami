import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AppHeader } from "../app-header";
import { LANG_COOKIE, THEME_COOKIE, parseLang, parseTheme } from "../login/strings";
import { PreferencesView } from "./preferences-view";

// Preferences: language and light/dark for this device.
export default async function PreferencesPage() {
  const jar = await cookies();
  const lang = parseLang(jar.get(LANG_COOKIE)?.value);
  const theme = parseTheme(jar.get(THEME_COOKIE)?.value);
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return (
    <main data-theme={theme} lang={lang} className="flex min-h-dvh flex-col bg-(--k-bg) text-(--k-text)">
      <AppHeader lang={lang} theme={theme} fullName={(user.user_metadata?.full_name as string | undefined) ?? ""} email={user.email ?? ""} />
      <div className="mx-auto w-full max-w-[720px] flex-1 px-4 pb-12 pt-6 md:px-10">
        <PreferencesView lang={lang} theme={theme} />
      </div>
    </main>
  );
}
