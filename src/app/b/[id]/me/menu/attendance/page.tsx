import { pageStrings } from "@/lib/i18n";
import { createClient } from "@/lib/supabase/server";
import { loadBusiness } from "../../../context";
import { MeShell } from "../../me-shell";
import { ME_EN, ME_SHARED, type MeStrings } from "../../me-strings";
import { dayRow, todayIn } from "../../clock/attendance-format";
import { toReq } from "../../leave/leave-format";
import { AttendanceView } from "./attendance-view";

// Attendance history: a month calendar and the details of the day you tap. Real: clock-ins and approved leave come from the database.
export default async function MeAttendancePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await loadBusiness(id);
  const t: MeStrings = await pageStrings("me", ME_EN, c.lang, ME_SHARED);
  const supabase = await createClient();
  const { data: biz } = await supabase.from("businesses").select("time_zone").eq("id", id).maybeSingle();
  const tz = (biz?.time_zone as string | undefined) ?? "Asia/Phnom_Penh";
  const today = todayIn(tz);
  const year = today.slice(0, 4);
  const [{ data: mem }, { data: rows }, { data: lv }] = await Promise.all([
    supabase.from("business_members").select("created_at").eq("business_id", id).eq("user_id", c.userId).maybeSingle(),
    supabase.from("attendance").select("work_date, clock_in, clock_out, late_minutes").eq("business_id", id).eq("user_id", c.userId).gte("work_date", `${year}-01-01`).lte("work_date", `${year}-12-31`).limit(400),
    supabase.from("leave_requests").select("id, kind, from_date, to_date, part, days, status, created_at, decided_at").eq("business_id", id).eq("user_id", c.userId).eq("status", "approved").lte("from_date", `${year}-12-31`).gte("to_date", `${year}-01-01`).limit(200),
  ]);
  const joined = mem?.created_at ? new Date(mem.created_at as string).toLocaleDateString("sv-SE", { timeZone: tz }) : `${year}-01-01`;
  return (
    <main data-theme={c.theme} lang={c.lang} className="flex min-h-dvh flex-col bg-(--k-bg) text-(--k-text)">
      {c.header}
      <MeShell t={t} businessId={id}>
        <AttendanceView t={t} lang={c.lang} businessId={id} tz={tz} today={today} start={joined < `${year}-01-01` ? `${year}-01-01` : joined} att={(rows ?? []).map((r) => dayRow(r, tz))} leave={(lv ?? []).map(toReq)} />
      </MeShell>
    </main>
  );
}
