import { pageStrings } from "@/lib/i18n";
import { createClient } from "@/lib/supabase/server";
import { loadBusiness } from "../../context";
import { MeShell } from "../me-shell";
import { ME_EN, ME_SHARED, type MeStrings } from "../me-strings";
import { dayRow, todayIn } from "./attendance-format";
import { ClockView } from "./clock-view";

// Clock in and out, plus your recent days. Real: your clock-ins come from the database.
export default async function MeClockPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await loadBusiness(id);
  const t: MeStrings = await pageStrings("me", ME_EN, c.lang, ME_SHARED);
  const supabase = await createClient();
  const [{ data: biz }, { data: ws }, { data: rows }] = await Promise.all([
    supabase.from("businesses").select("time_zone").eq("id", id).maybeSingle(),
    supabase.from("work_settings").select("shift_start, shift_end").eq("business_id", id).maybeSingle(),
    supabase.from("attendance").select("work_date, clock_in, clock_out, late_minutes").eq("business_id", id).eq("user_id", c.userId).order("work_date", { ascending: false }).limit(8),
  ]);
  const tz = (biz?.time_zone as string | undefined) ?? "Asia/Phnom_Penh";
  const shift = { from: ((ws?.shift_start as string | undefined) ?? "08:00").slice(0, 5), to: ((ws?.shift_end as string | undefined) ?? "17:00").slice(0, 5) };
  return (
    <main data-theme={c.theme} lang={c.lang} className="flex min-h-dvh flex-col bg-(--k-bg) text-(--k-text)">
      {c.header}
      <MeShell t={t} businessId={id}>
        <ClockView t={t} lang={c.lang} businessId={id} shift={shift} today={todayIn(tz)} days={(rows ?? []).map((r) => dayRow(r, tz))} />
      </MeShell>
    </main>
  );
}
