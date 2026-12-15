import { cookies } from "next/headers";
import { dateLocale } from "@/lib/locale";
import { createClient } from "@/lib/supabase/server";
import { AppHeader } from "../../app-header";
import { LANG_COOKIE, THEME_COOKIE, parseLang, parseTheme } from "../../login/strings";
import { ErrorsProvider } from "@/lib/errors-provider";
import { pageStrings } from "@/lib/i18n";
import { WIZARD_EN, WIZARD_SHARED } from "./wizard-strings";
import { Wizard } from "./wizard";

export default async function NewBusiness() {
  const jar = await cookies();
  const lang = parseLang(jar.get(LANG_COOKIE)?.value);
  const theme = parseTheme(jar.get(THEME_COOKIE)?.value);
  const t = await pageStrings("wizard", WIZARD_EN, lang, WIZARD_SHARED);
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // The trial runs 90 days from today (day 1 is today).
  const start = new Date();
  const end = new Date(start.getTime() + 89 * 24 * 60 * 60 * 1000);
  const fmt = (d: Date) => d.toLocaleDateString(dateLocale(lang), { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Phnom_Penh" });

  return (
    <main data-theme={theme} lang={lang} className="flex min-h-dvh flex-col bg-(--k-bg) text-(--k-text)">
      <AppHeader lang={lang} theme={theme} fullName={(user?.user_metadata?.full_name as string | undefined) ?? ""} email={user?.email ?? ""} />
      <div className="mx-auto flex w-full max-w-[720px] flex-1 flex-col px-4 pb-12 pt-8 md:px-10">
        <ErrorsProvider lang={lang}><Wizard lang={lang} t={t} trialStart={fmt(start)} trialEnd={fmt(end)} /></ErrorsProvider>
      </div>
    </main>
  );
}
