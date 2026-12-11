import { PendingLink } from "@/components/pending-link";
import { requirePlatformStaff } from "@/lib/platform";
import { createClient } from "@/lib/supabase/server";

// Platform log: the newest 50 changes. The database only returns rows to staff with log.view.
export default async function PlatformLog() {
  const me = await requirePlatformStaff();
  const canView = me.permissions.some((p) => p.key === "log.view" && p.granted);
  const supabase = await createClient();
  const { data: rows } = canView
    ? await supabase
        .from("platform_audit_log")
        .select("id, created_at, action, target_table, reason, actor_user_id")
        .order("created_at", { ascending: false })
        .limit(50)
    : { data: [] };

  return (
    <main className="kami-enter mx-auto max-w-3xl px-4 py-8">
      <PendingLink href={"/platform"} status="Opening, please wait." iconAt="end" className="inline-flex items-center gap-1.5 text-sm text-(--k-muted) underline">← Console</PendingLink>
      <h1 className="mt-2 text-3xl font-bold">Platform log</h1>
      {!canView ? (
        <p className="mt-4 rounded-xl bg-(--k-card) p-4 text-(--k-muted)">Your role cannot read the platform log.</p>
      ) : !rows?.length ? (
        <p className="mt-4 rounded-xl bg-(--k-card) p-4 text-(--k-muted)">Nothing has been logged yet.</p>
      ) : (
        <ul className="mt-4 flex flex-col gap-2">
          {rows.map((r) => (
            <li key={r.id} className="rounded-xl bg-(--k-card) p-4 shadow-sm">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-mono text-sm font-semibold">{r.action}</span>
                <time dateTime={r.created_at} className="text-xs text-(--k-muted)">
                  {new Date(r.created_at).toISOString().replace("T", " ").slice(0, 16)} UTC
                </time>
              </div>
              <p className="mt-1 text-sm">{r.reason}</p>
              <p className="mt-1 text-xs text-(--k-muted)">{r.actor_user_id ? "By staff" : "Automatic"}</p>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
