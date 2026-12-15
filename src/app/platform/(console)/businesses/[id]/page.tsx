import { PendingLink } from "@/components/pending-link";
import { notFound } from "next/navigation";
import { requirePlatformStaff } from "@/lib/platform";
import { createClient } from "@/lib/supabase/server";
import { SuspendForm } from "./suspend-form";
import { cardClass } from "@/components/kit/card";

const day = (iso: string | null) => (iso ? new Date(iso).toISOString().slice(0, 10) : "—");

export default async function BusinessPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const me = await requirePlatformStaff();
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const can = (key: string) => me.permissions.some((p) => p.key === key && p.granted);
  if (!can("biz.view")) notFound();

  const supabase = await createClient();
  const { data: b } = await supabase
    .from("businesses")
    .select("id, name, created_at, subscriptions ( status, trial_ends_at, grace_days, plans ( name ) )")
    .eq("id", id)
    .maybeSingle();
  if (!b) notFound();
  const raw = b.subscriptions as unknown as { status: string; trial_ends_at: string | null; grace_days: number; plans: { name: string } | { name: string }[] | null } | null;
  const s = Array.isArray(raw) ? raw[0] : raw;
  const plan = s ? (Array.isArray(s.plans) ? s.plans[0]?.name : s.plans?.name) : null;
  const suspended = s?.status === "suspended";

  return (
    <main className="kami-enter mx-auto max-w-3xl px-4 py-8">
      <PendingLink href={"/platform/businesses"} status="Opening, please wait." iconAt="end" className="inline-flex items-center gap-1.5 text-sm text-(--k-muted) underline">← Businesses</PendingLink>
      <h1 className="mt-2 text-3xl font-bold">{b.name}</h1>
      <section className={`mt-4 ${cardClass("md")}`} aria-labelledby="sub-h">
        <h2 id="sub-h" className="text-lg font-semibold">Subscription</h2>
        <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
          <dt className="text-(--k-muted)">Plan</dt><dd>{plan ?? "None"}</dd>
          <dt className="text-(--k-muted)">Status</dt><dd className="font-semibold">{s?.status ?? "None"}</dd>
          <dt className="text-(--k-muted)">Trial ends</dt><dd>{day(s?.trial_ends_at ?? null)}</dd>
          <dt className="text-(--k-muted)">Created</dt><dd>{day(b.created_at)}</dd>
        </dl>
      </section>
      {s && can("biz.suspend") && (
        <section className={`mt-4 ${cardClass("md")}`} aria-labelledby="sus-h">
          <h2 id="sus-h" className="text-lg font-semibold">{suspended ? "Reactivate" : "Suspend"}</h2>
          <p className="mt-1 text-sm text-(--k-muted)">
            {suspended
              ? "The business is suspended and cannot change data. Reactivating restores its earlier status."
              : "A suspended business cannot add, edit or delete data until you reactivate it."}
          </p>
          <SuspendForm id={b.id} suspended={suspended} />
        </section>
      )}
    </main>
  );
}
