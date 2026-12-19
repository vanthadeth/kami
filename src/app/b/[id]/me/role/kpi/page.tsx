import { pageStrings } from "@/lib/i18n";
import { createClient } from "@/lib/supabase/server";
import { loadBusiness } from "../../../context";
import { MeShell } from "../../me-shell";
import { ME_EN, ME_SHARED, type MeStrings } from "../../me-strings";
import { todayIn } from "../../clock/attendance-format";
import { KpiHistory } from "./kpi-history";
import { pctOf, toItem } from "./kpi-format";

// KPI history: the score chart for this year and each month's KPIs. Real: scores and results come from the database.
export default async function MeKpiPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await loadBusiness(id);
  const t: MeStrings = await pageStrings("me", ME_EN, c.lang, ME_SHARED);
  const supabase = await createClient();
  const { data: biz } = await supabase.from("businesses").select("time_zone").eq("id", id).maybeSingle();
  const year = Number(todayIn((biz?.time_zone as string | undefined) ?? "Asia/Phnom_Penh").slice(0, 4));
  const [{ data: scores }, { data: items }] = await Promise.all([
    supabase.from("kpi_scores").select("month, score, scored_on").eq("business_id", id).eq("user_id", c.userId).gte("month", `${year - 1}-01-01`).lte("month", `${year}-12-01`).order("month").limit(30),
    supabase.from("kpi_items").select("month, name, actual, target, unit, note").eq("business_id", id).eq("user_id", c.userId).gte("month", `${year}-01-01`).lte("month", `${year}-12-01`).order("position").limit(100),
  ]);
  const results: Record<string, { name: string; pct: number }[]> = {};
  for (const r of items ?? []) (results[r.month as string] ??= []).push({ name: r.name as string, pct: pctOf(toItem(r)) });
  const rows = (scores ?? []).map((s) => ({ month: s.month as string, score: s.score as number, scoredOn: (s.scored_on as string | null) ?? null }));
  return (
    <main data-theme={c.theme} lang={c.lang} className="flex min-h-dvh flex-col bg-(--k-bg) text-(--k-text)">
      {c.header}
      <MeShell t={t} businessId={id}>
        <KpiHistory t={t} lang={c.lang} businessId={id} year={year} thisYear={rows.filter((r) => r.month.startsWith(`${year}-`))} lastYear={rows.filter((r) => r.month.startsWith(`${year - 1}-`) && r.scoredOn).map((r) => r.score)} results={results} />
      </MeShell>
    </main>
  );
}
