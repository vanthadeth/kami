import { pageStrings } from "@/lib/i18n";
import { loadBusiness } from "../../../context";
import { MeShell } from "../../me-shell";
import { ME_EN, ME_SHARED, type MeStrings } from "../../me-strings";
import { PayslipsView } from "./payslips-view";

// Payslips: the latest payslip, a month list by year, and a detail sheet. Sample figures for now; nothing is saved.
export default async function MePayslipsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await loadBusiness(id);
  const t: MeStrings = await pageStrings("me", ME_EN, c.lang, ME_SHARED);
  return (
    <main data-theme={c.theme} lang={c.lang} className="flex min-h-dvh flex-col bg-(--k-bg) text-(--k-text)">
      {c.header}
      <MeShell t={t} businessId={id}>
        <PayslipsView t={t} lang={c.lang} businessId={id} businessName={c.businessName} />
      </MeShell>
    </main>
  );
}
