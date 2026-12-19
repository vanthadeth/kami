import { pageStrings } from "@/lib/i18n";
import { createClient } from "@/lib/supabase/server";
import { loadBusiness } from "../../context";
import { MeShell } from "../me-shell";
import { ME_EN, ME_SHARED, type MeStrings } from "../me-strings";
import { RewardsView, type Reward } from "./rewards-view";

// Rewards: awards and letters you received. Real data; the owner gives them with give_reward.
export default async function MeRewardsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await loadBusiness(id);
  const t: MeStrings = await pageStrings("me", ME_EN, c.lang, ME_SHARED);
  const supabase = await createClient();
  const { data } = await supabase
    .from("rewards")
    .select("id, kind, title, summary, body, from_name, given_on, read_at")
    .eq("business_id", id)
    .eq("user_id", c.userId)
    .order("given_on", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(100);
  const rewards: Reward[] = (data ?? []).map((r) => ({
    id: r.id as string,
    kind: r.kind === "letter" ? "letter" : "award",
    title: r.title as string,
    summary: (r.summary as string) ?? "",
    body: (r.body as string) ?? "",
    from: (r.from_name as string) ?? "",
    date: r.given_on as string,
    isNew: r.read_at == null,
  }));
  return (
    <main data-theme={c.theme} lang={c.lang} className="flex min-h-dvh flex-col bg-(--k-bg) text-(--k-text)">
      {c.header}
      <MeShell t={t} businessId={id}>
        <RewardsView t={t} lang={c.lang} businessId={id} initial={rewards} />
      </MeShell>
    </main>
  );
}
