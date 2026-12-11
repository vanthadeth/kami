import { PendingLink } from "@/components/pending-link";
import { requirePlatformStaff } from "@/lib/platform";
import { createClient } from "@/lib/supabase/server";

// Plan catalog, read only for now. Any staff member can read plans.
export default async function Plans() {
  await requirePlatformStaff();
  const supabase = await createClient();
  const { data: plans } = await supabase
    .from("plans")
    .select("id, key, name, description, status, trial_days, billing_interval, currency, base_price, is_public")
    .order("created_at");

  return (
    <main className="kami-enter mx-auto max-w-3xl px-4 py-8">
      <PendingLink href={"/platform"} status="Opening, please wait." iconAt="end" className="inline-flex items-center gap-1.5 text-sm text-(--k-muted) underline">← Console</PendingLink>
      <h1 className="mt-2 text-3xl font-bold">Plans</h1>
      {!plans?.length ? (
        <p className="mt-4 rounded-xl bg-(--k-card) p-4 text-(--k-muted)">No plans yet.</p>
      ) : (
        <ul className="mt-4 flex flex-col gap-2">
          {plans.map((p) => (
            <li key={p.id} className="rounded-xl bg-(--k-card) p-4 shadow-sm">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-semibold">{p.name}</span>
                <span className="rounded-full bg-(--k-line2) px-3 py-1 text-xs font-semibold">
                  {p.status === "archived" ? "Archived" : p.is_public ? "Public" : "Hidden"}
                </span>
              </div>
              {p.description && <p className="mt-1 text-sm">{p.description}</p>}
              <p className="mt-1 text-sm text-(--k-muted)">
                {p.base_price === 0 ? "Free" : `${(p.base_price / 100).toFixed(2)} ${p.currency}`}
                {p.billing_interval !== "none" && ` per ${p.billing_interval}`}
                {p.trial_days != null && ` · ${p.trial_days}-day trial`}
              </p>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-6 text-sm text-(--k-muted)">Adding and editing plans comes in a later step.</p>
    </main>
  );
}
