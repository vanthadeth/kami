import { pageStrings } from "@/lib/i18n";
import { createClient } from "@/lib/supabase/server";
import { loadBusiness } from "../../context";
import { MeShell } from "../me-shell";
import { ME_EN, ME_SHARED, type MeStrings } from "../me-strings";
import { todayIn } from "../clock/attendance-format";
import { LeaveView } from "./leave-view";
import { toReq } from "./leave-format";

// Leave: yearly balance, request form and my requests. Real: requests and the allowance come from the database.
export default async function MeLeavePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await loadBusiness(id);
  const t: MeStrings = await pageStrings("me", ME_EN, c.lang, ME_SHARED);
  const supabase = await createClient();
  const [{ data: biz }, { data: ls }, { data: rows }] = await Promise.all([
    supabase.from("businesses").select("time_zone").eq("id", id).maybeSingle(),
    supabase.from("leave_settings").select("annual_days, sick_days").eq("business_id", id).maybeSingle(),
    supabase.from("leave_requests").select("id, kind, from_date, to_date, part, days, status, created_at, decided_at").eq("business_id", id).eq("user_id", c.userId).order("created_at", { ascending: false }).limit(50),
  ]);
  const tz = (biz?.time_zone as string | undefined) ?? "Asia/Phnom_Penh";
  const allow = { annual: Number(ls?.annual_days ?? 18), sick: Number(ls?.sick_days ?? 6) };
  return (
    <main data-theme={c.theme} lang={c.lang} className="flex min-h-dvh flex-col bg-(--k-bg) text-(--k-text)">
      {c.header}
      <MeShell t={t} businessId={id}>
        <LeaveView t={t} lang={c.lang} businessId={id} tz={tz} today={todayIn(tz)} allow={allow} initial={(rows ?? []).map(toReq)} />
      </MeShell>
    </main>
  );
}
