import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AppHeader } from "../app-header";
import { LANG_COOKIE, THEME_COOKIE, parseLang, parseTheme } from "../login/strings";
import { ErrorsProvider } from "@/lib/errors-provider";
import { pageStrings } from "@/lib/i18n";
import { PROFILE_EN, PROFILE_SHARED } from "./profile-strings";
import { ProfileView, type ProfileData } from "./profile-view";

// My profile: the signed-in person's own details.
export default async function ProfilePage() {
  const jar = await cookies();
  const lang = parseLang(jar.get(LANG_COOKIE)?.value);
  const theme = parseTheme(jar.get(THEME_COOKIE)?.value);
  const t = await pageStrings("profile", PROFILE_EN, lang, PROFILE_SHARED);
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: p } = await supabase.from("user_profiles")
    .select("display_name, gender, date_of_birth, dob_visible, emergency1_name, emergency1_rel, emergency1_phone, emergency2_name, emergency2_rel, emergency2_phone").maybeSingle();
  const meta = (user.user_metadata?.full_name as string | undefined) ?? "";
  const data: ProfileData = {
    name: (p?.display_name as string | null) || meta, gender: (p?.gender as string | null) ?? "",
    dob: (p?.date_of_birth as string | null) ?? "", dobVisible: !!p?.dob_visible,
    e1Name: (p?.emergency1_name as string | null) ?? "", e1Rel: (p?.emergency1_rel as string | null) ?? "", e1Phone: (p?.emergency1_phone as string | null) ?? "",
    e2Name: (p?.emergency2_name as string | null) ?? "", e2Rel: (p?.emergency2_rel as string | null) ?? "", e2Phone: (p?.emergency2_phone as string | null) ?? "",
  };
  return (
    <main data-theme={theme} lang={lang} className="flex min-h-dvh flex-col bg-(--k-bg) text-(--k-text)">
      <AppHeader lang={lang} theme={theme} fullName={data.name} email={user.email ?? ""} />
      <div className="mx-auto w-full max-w-[720px] flex-1 px-4 pb-12 pt-6 md:px-10">
        <ErrorsProvider lang={lang}><ProfileView lang={lang} t={t} data={data} /></ErrorsProvider>
      </div>
    </main>
  );
}
