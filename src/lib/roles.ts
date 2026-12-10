import type { createClient } from "@/lib/supabase/server";

// Display names of custom roles (built-in roles have translated names in each page's strings).
// Keyed "businessId/roleKey". Only asks the database when a custom role is involved.
export async function customRoleNames(supabase: Awaited<ReturnType<typeof createClient>>, memberships: { id: string; role: string }[]) {
  const names = new Map<string, string>();
  const custom = memberships.filter((m) => !["owner", "manager", "staff"].includes(m.role));
  if (custom.length === 0) return names;
  const { data } = await supabase.from("business_roles").select("business_id, key, name").eq("builtin", false).in("business_id", custom.map((m) => m.id));
  (data ?? []).forEach((r) => names.set(`${r.business_id}/${r.key}`, r.name as string));
  return names;
}
