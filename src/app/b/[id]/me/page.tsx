import { pageStrings } from "@/lib/i18n";
import { createClient } from "@/lib/supabase/server";
import { loadBusiness } from "../context";
import { HomeView } from "./home-view";
import { MeShell } from "./me-shell";
import { todayIn } from "./clock/attendance-format";
import { ME_EN, ME_SHARED, type MeStrings } from "./me-strings";

// The Me app: each person's own page in a business. Everyone who is an active member can open it.
// Home: your profile and leave balance are real; performance and rewards are still sample numbers.
export default async function MePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await loadBusiness(id);
  const t: MeStrings = await pageStrings("me", ME_EN, c.lang, ME_SHARED);

  const supabase = await createClient();
  const { data: me } = await supabase.from("business_members").select("position, department").eq("business_id", id).eq("user_id", c.userId).maybeSingle();
  const job = [me?.position, me?.department].filter(Boolean).join(" · ") || t.noPosition;

  // Leave balance: yearly allowance minus pending and approved requests that start this year.
  const { data: biz } = await supabase.from("businesses").select("time_zone").eq("id", id).maybeSingle();
  const year = todayIn((biz?.time_zone as string | undefined) ?? "Asia/Phnom_Penh").slice(0, 4);
  const [{ data: ls }, { data: lv }] = await Promise.all([
    supabase.from("leave_settings").select("annual_days, sick_days").eq("business_id", id).maybeSingle(),
    supabase.from("leave_requests").select("kind, days, status").eq("business_id", id).eq("user_id", c.userId).in("status", ["pending", "approved"]).gte("from_date", `${year}-01-01`).lte("from_date", `${year}-12-31`).limit(200),
  ]);
  const used = (k: string) => (lv ?? []).filter((r) => r.kind === k).reduce((n, r) => n + Number(r.days), 0);
  const annual = Number(ls?.annual_days ?? 18), sick = Number(ls?.sick_days ?? 6);
  const leave = { annual: { left: annual - used("annual"), of: annual }, sick: { left: sick - used("sick"), of: sick }, waiting: (lv ?? []).filter((r) => r.status === "pending").length };

  return (
    <main data-theme={c.theme} lang={c.lang} className="flex min-h-dvh flex-col bg-(--k-bg) text-(--k-text)">
      {c.header}
      <MeShell t={t} businessId={id}>
        <HomeView t={t} firstName={c.firstName} fullName={c.fullName} job={job} businessId={id} leave={leave} />
      </MeShell>
    </main>
  );
}
