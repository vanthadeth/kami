import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AppHeader } from "../app-header";
import { LANG_COOKIE, THEME_COOKIE, parseLang, parseTheme } from "../login/strings";
import { pageStrings } from "@/lib/i18n";
import { SECURITY_EN, SECURITY_SHARED } from "./security-strings";
import { SecurityView } from "./security-view";

// Login & security: sign-in methods and the password.
export default async function SecurityPage() {
  const jar = await cookies();
  const lang = parseLang(jar.get(LANG_COOKIE)?.value);
  const theme = parseTheme(jar.get(THEME_COOKIE)?.value);
  const t = await pageStrings("security", SECURITY_EN, lang, SECURITY_SHARED);
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const providers = new Set((user.identities ?? []).map((i) => i.provider));
  const googleEmail = (user.identities ?? []).find((i) => i.provider === "google")?.identity_data?.email as string | undefined;
  return (
    <main data-theme={theme} lang={lang} className="flex min-h-dvh flex-col bg-(--k-bg) text-(--k-text)">
      <AppHeader lang={lang} theme={theme} fullName={(user.user_metadata?.full_name as string | undefined) ?? ""} email={user.email ?? ""} />
      <div className="mx-auto w-full max-w-[720px] flex-1 px-4 pb-12 pt-6 md:px-10">
        <SecurityView lang={lang} t={t} google={providers.has("google") ? (googleEmail ?? "") || true : false} hasPassword={providers.has("email")} />
      </div>
    </main>
  );
}
