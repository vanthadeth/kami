import { pageStrings } from "@/lib/i18n";
import { createClient } from "@/lib/supabase/server";
import { loadBusiness } from "../../context";
import { MeShell } from "../me-shell";
import { ME_EN, ME_SHARED, type MeStrings } from "../me-strings";
import { RoleView } from "./role-view";

// My job: the position, how the latest KPI score was made, and the duties. KPI numbers and duties are sample text for now.
export default async function MeRolePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await loadBusiness(id);
  const t: MeStrings = await pageStrings("me", ME_EN, c.lang, ME_SHARED);
  const supabase = await createClient();
  const { data: me } = await supabase.from("business_members").select("position, department").eq("business_id", id).eq("user_id", c.userId).maybeSingle();
  return (
    <main data-theme={c.theme} lang={c.lang} className="flex min-h-dvh flex-col bg-(--k-bg) text-(--k-text)">
      {c.header}
      <MeShell t={t} businessId={id}>
        <RoleView t={t} position={me?.position || t.noPosition} department={me?.department || t.dept} businessId={id} />
      </MeShell>
    </main>
  );
}
