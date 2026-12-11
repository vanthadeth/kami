import { PendingLink } from "@/components/pending-link";
import { requirePlatformStaff } from "@/lib/platform";
import { createClient } from "@/lib/supabase/server";

type Sub = { status: string; trial_ends_at: string | null; plans: { name: string } | { name: string }[] | null };

const STATUS: Record<string, string> = {
  trialing: "Free trial", active: "Active", expired: "Expired", suspended: "Suspended",
};
const day = (iso: string | null) => (iso ? new Date(iso).toISOString().slice(0, 10) : "—");

// Every business, newest first. The database only returns rows to staff with biz.view.
export default async function Businesses() {
  const me = await requirePlatformStaff();
  const canView = me.permissions.some((p) => p.key === "biz.view" && p.granted);
  const supabase = await createClient();
  const { data: rows } = canView
    ? await supabase
        .from("businesses")
        .select("id, name, created_at, subscriptions ( status, trial_ends_at, plans ( name ) )")
        .order("created_at", { ascending: false })
        .limit(100)
    : { data: [] };

  return (
    <main className="kami-enter mx-auto max-w-3xl px-4 py-8">
      <PendingLink href={"/platform"} status="Opening, please wait." iconAt="end" className="inline-flex items-center gap-1.5 text-sm text-(--k-muted) underline">← Console</PendingLink>
      <h1 className="mt-2 text-3xl font-bold">Businesses</h1>
      {!canView ? (
        <p className="mt-4 rounded-xl bg-(--k-card) p-4 text-(--k-muted)">Your role cannot see businesses.</p>
      ) : !rows?.length ? (
        <p className="mt-4 rounded-xl bg-(--k-card) p-4 text-(--k-muted)">No businesses yet. They appear here when people sign up and create one.</p>
      ) : (
        <ul className="mt-4 flex flex-col gap-2">
          {rows.map((b) => {
            const raw = b.subscriptions as unknown as Sub | Sub[] | null;
            const s = Array.isArray(raw) ? raw[0] : raw;
            const plan = s ? (Array.isArray(s.plans) ? s.plans[0]?.name : s.plans?.name) : null;
            return (
              <li key={b.id} className="rounded-xl bg-(--k-card) p-4 shadow-sm">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <PendingLink href={`/platform/businesses/${b.id}`} status="Opening, please wait." iconAt="end" className="inline-flex items-center gap-1.5 font-semibold underline">{b.name}</PendingLink>
                  <span className="rounded-full bg-(--k-line2) px-3 py-1 text-xs font-semibold">{s ? STATUS[s.status] ?? s.status : "No plan"}</span>
                </div>
                <p className="mt-1 text-sm text-(--k-muted)">
                  {plan ?? "No plan"} · created {day(b.created_at)}
                  {s?.status === "trialing" && ` · trial ends ${day(s.trial_ends_at)}`}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
