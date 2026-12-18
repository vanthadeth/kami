import { pageStrings } from "@/lib/i18n";
import { createClient } from "@/lib/supabase/server";
import { loadBusiness } from "../../context";
import { MeShell } from "../me-shell";
import { ME_EN, ME_SHARED, type MeStrings } from "../me-strings";
import { MenuView } from "./menu-view";

// Menu: my records and account links. Pages that are not built yet show a "Soon" tag. Row subtitles are sample text for now.
export default async function MeMenuPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await loadBusiness(id);
  const t: MeStrings = await pageStrings("me", ME_EN, c.lang, ME_SHARED);
  const supabase = await createClient();
  const { data: me } = await supabase.from("business_members").select("position, department").eq("business_id", id).eq("user_id", c.userId).maybeSingle();
  const job = [me?.position, me?.department].filter(Boolean).join(" · ") || t.noPosition;
  return (
    <main data-theme={c.theme} lang={c.lang} className="flex min-h-dvh flex-col bg-(--k-bg) text-(--k-text)">
      {c.header}
      <MeShell t={t} businessId={id}>
        <MenuView t={t} fullName={c.fullName || c.firstName} job={job} businessId={id} />
      </MeShell>
    </main>
  );
}
