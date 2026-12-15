import { cookies } from "next/headers";
import { dateLocale } from "@/lib/locale";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { subscriptionView, type SubRow } from "@/lib/subscription";
import { AppHeader } from "../../../app-header";
import { LANG_COOKIE, THEME_COOKIE, parseLang, parseTheme } from "../../../login/strings";
import { pageStrings } from "@/lib/i18n";
import { SUB_EN, SUB_SHARED } from "./subscription-strings";
import { SubscriptionView } from "./subscription-view";

export default async function SubscriptionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const jar = await cookies();
  const lang = parseLang(jar.get(LANG_COOKIE)?.value);
  const theme = parseTheme(jar.get(THEME_COOKIE)?.value);

  const t = await pageStrings("subscription", SUB_EN, lang, SUB_SHARED);
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const [{ data: biz }, { data: sub }, { data: member }, { data: acc }] = await Promise.all([
    supabase.from("businesses").select("name").eq("id", id).maybeSingle(),
    supabase.from("subscriptions").select("status, created_at, trial_ends_at, grace_days").eq("business_id", id).maybeSingle(),
    supabase.from("business_members").select("role").eq("business_id", id).eq("user_id", user?.id ?? "").maybeSingle(),
    supabase.rpc("my_access", { p_business_id: id }),
  ]);
  if (!biz || !sub) notFound();
  // Only people whose access includes the Subscription app can open this page.
  const mayOpen = (acc ?? []).some((a: Record<string, string>) => a.app_key === "subscription" && a.can_view !== "none");
  if (!mayOpen) notFound();

  const v = subscriptionView(sub as SubRow);
  const fmt = (d: Date) => d.toLocaleDateString(dateLocale(lang), { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Phnom_Penh" });

  return (
    <main data-theme={theme} lang={lang} className="flex min-h-dvh flex-col bg-(--k-bg) text-(--k-text)">
      <AppHeader lang={lang} theme={theme} fullName={(user?.user_metadata?.full_name as string | undefined) ?? ""} email={user?.email ?? ""} />
      <div className="mx-auto w-full max-w-[960px] flex-1 px-4 pb-12 pt-6 md:px-10">
        <SubscriptionView
          lang={lang}
          t={t}
          data={{
            businessId: id, businessName: biz.name, isOwner: member?.role === "owner",
            phase: v.phase, trialDays: v.trialDays, graceDays: v.graceDays, day: v.day, daysLeft: v.daysLeft, progress: v.progress,
            started: fmt(v.started), trialEnd: fmt(v.trialEnd), readOnlyFrom: fmt(v.readOnlyFrom),
          }}
        />
      </div>
    </main>
  );
}
