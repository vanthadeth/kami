import { pageStrings } from "@/lib/i18n";
import { createClient } from "@/lib/supabase/server";
import { loadBusiness } from "../../context";
import { MeShell } from "../me-shell";
import { ME_EN, ME_SHARED, type MeStrings } from "../me-strings";
import { ProfileView } from "./profile-view";

// My profile: work and contact details, read only (HR keeps them). Name, email, position, department, start date and KAMI ID are real; the rest is sample text for now.
export default async function MeProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await loadBusiness(id);
  const t: MeStrings = await pageStrings("me", ME_EN, c.lang, ME_SHARED);
  const supabase = await createClient();
  const [{ data: me }, { data: profile }] = await Promise.all([
    supabase.from("business_members").select("position, department, created_at").eq("business_id", id).eq("user_id", c.userId).maybeSingle(),
    supabase.from("user_profiles").select("kami_id").maybeSingle(),
  ]);
  return (
    <main data-theme={c.theme} lang={c.lang} className="flex min-h-dvh flex-col bg-(--k-bg) text-(--k-text)">
      {c.header}
      <MeShell t={t} businessId={id}>
        <ProfileView t={t} lang={c.lang} businessId={id} fullName={c.fullName || c.firstName} email={c.email} position={me?.position || ""} department={me?.department || ""}
          startDate={(me?.created_at as string | undefined) ?? ""} kamiId={(profile?.kami_id as string | undefined) ?? ""} />
      </MeShell>
    </main>
  );
}
