import { pageStrings } from "@/lib/i18n";
import { createClient } from "@/lib/supabase/server";
import { loadBusiness } from "../../../context";
import { MeShell } from "../../me-shell";
import { ME_EN, ME_SHARED, type MeStrings } from "../../me-strings";
import { PayslipsView, type Slip } from "./payslips-view";

// Payslips: the latest payslip, a month list by year, and a detail sheet. Real: published payslips come from the database.
export default async function MePayslipsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await loadBusiness(id);
  const t: MeStrings = await pageStrings("me", ME_EN, c.lang, ME_SHARED);
  const supabase = await createClient();
  const { data } = await supabase
    .from("payslips")
    .select("id, period, fixed_salary, achievement_salary, allowance, commission, bonus, nssf, tax, paid_on")
    .eq("business_id", id).eq("user_id", c.userId).eq("status", "published")
    .order("period", { ascending: false }).limit(60);
  const n = (v: unknown) => Number(v ?? 0);
  const slips: Slip[] = (data ?? []).map((r) => {
    const basic = n(r.fixed_salary), ach = n(r.achievement_salary), allow = n(r.allowance), comm = n(r.commission), bonus = n(r.bonus);
    const gross = basic + ach + allow + comm + bonus, nssf = n(r.nssf), tax = n(r.tax);
    return { id: r.id as string, y: Number((r.period as string).slice(0, 4)), m: Number((r.period as string).slice(5, 7)) - 1, basic, ach, allow, comm, bonus, gross, nssf, tax, ded: nssf + tax, net: gross - nssf - tax, paidOn: (r.paid_on as string | null) ?? null };
  });
  return (
    <main data-theme={c.theme} lang={c.lang} className="flex min-h-dvh flex-col bg-(--k-bg) text-(--k-text)">
      {c.header}
      <MeShell t={t} businessId={id}>
        <PayslipsView t={t} lang={c.lang} businessId={id} businessName={c.businessName} slips={slips} />
      </MeShell>
    </main>
  );
}
