import { pageStrings } from "@/lib/i18n";
import { createClient } from "@/lib/supabase/server";
import { loadBusiness } from "../context";
import { MeApp } from "./me-app";
import { ME_EN, ME_SHARED, type MeStrings } from "./me-strings";

// The Me app: each person's own page in a business. Everyone who is an active member can open it.
// The screens run on sample data for now; the database comes after they are approved.
export default async function MePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await loadBusiness(id);
  const t: MeStrings = await pageStrings("me", ME_EN, c.lang, ME_SHARED);

  const supabase = await createClient();
  const { data: me } = await supabase.from("business_members").select("position, department").eq("business_id", id).eq("user_id", c.userId).maybeSingle();
  const job = [me?.position, me?.department].filter(Boolean).join(" · ") || t.noPosition;

  return (
    <main data-theme={c.theme} lang={c.lang} className="flex min-h-dvh flex-col bg-(--k-bg) text-(--k-text)">
      {c.header}
      <MeApp t={t} lang={c.lang} businessId={id} firstName={c.firstName} fullName={c.fullName} job={job} businessName={c.businessName} />
    </main>
  );
}
