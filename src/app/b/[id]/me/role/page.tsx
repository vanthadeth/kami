import { pageStrings } from "@/lib/i18n";
import { createClient } from "@/lib/supabase/server";
import { loadBusiness } from "../../context";
import { MeShell } from "../me-shell";
import { ME_EN, ME_SHARED, type MeStrings } from "../me-strings";
import { RoleView } from "./role-view";
import { toItem } from "./kpi/kpi-format";

// My job: the position, how the latest KPI score was made, and the duties. Real: the job description and KPIs come from the database.
export default async function MeRolePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await loadBusiness(id);
  const t: MeStrings = await pageStrings("me", ME_EN, c.lang, ME_SHARED);
  const supabase = await createClient();
  const [{ data: me }, { data: jd }, { data: ws }, { data: sc }] = await Promise.all([
    supabase.from("business_members").select("position, department, created_at").eq("business_id", id).eq("user_id", c.userId).maybeSingle(),
    supabase.from("job_descriptions").select("purpose, duties, reports_to, employment_type").eq("business_id", id).eq("user_id", c.userId).maybeSingle(),
    supabase.from("work_settings").select("shift_start, shift_end").eq("business_id", id).maybeSingle(),
    supabase.from("kpi_scores").select("month, score, scored_on").eq("business_id", id).eq("user_id", c.userId).not("scored_on", "is", null).order("month", { ascending: false }).limit(1),
  ]);
  const latest = sc?.[0] ?? null;
  const { data: rows } = latest
    ? await supabase.from("kpi_items").select("name, actual, target, unit, note").eq("business_id", id).eq("user_id", c.userId).eq("month", latest.month as string).order("position")
    : { data: [] };
  const hm = (v: unknown, d: string) => ((v as string | undefined) ?? d).slice(0, 5);
  return (
    <main data-theme={c.theme} lang={c.lang} className="flex min-h-dvh flex-col bg-(--k-bg) text-(--k-text)">
      {c.header}
      <MeShell t={t} businessId={id}>
        <RoleView
          t={t} lang={c.lang} businessId={id}
          position={me?.position || t.noPosition} department={me?.department || ""}
          purpose={(jd?.purpose as string | undefined) ?? ""} duties={(jd?.duties as string[] | undefined) ?? []}
          reportsTo={(jd?.reports_to as string | undefined) ?? ""} employmentType={(jd?.employment_type as string | undefined) ?? ""}
          joined={me?.created_at ? new Date(me.created_at as string).toLocaleDateString(c.lang === "km" ? "km-KH" : "en-GB", { day: "numeric", month: "short", year: "numeric" }) : ""}
          shift={`${hm(ws?.shift_start, "08:00")} ${t.lvTo2} ${hm(ws?.shift_end, "17:00")}`}
          latest={latest ? { month: latest.month as string, score: latest.score as number, scoredOn: latest.scored_on as string, items: (rows ?? []).map(toItem) } : null}
        />
      </MeShell>
    </main>
  );
}
