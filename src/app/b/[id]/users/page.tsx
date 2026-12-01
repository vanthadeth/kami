import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { loadBusiness } from "../context";
import { USERS_STRINGS } from "./users-strings";
import { UsersView, type MemberRow, type InviteRow } from "./users-view";

// Users & roles: the owner's list of people and pending invitations.
export default async function UsersPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await loadBusiness(id);
  if (c.role !== "owner") notFound();   // owner only

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const [{ data: members }, { data: invites }, { data: roles }] = await Promise.all([
    supabase.rpc("list_business_members", { p_business_id: id }),
    supabase.from("business_invitations")
      .select("id, kind, kami_id, invitee_name, position, department, role_key, expires_at")
      .eq("business_id", id).eq("state", "pending").order("created_at", { ascending: false }),
    supabase.from("business_roles").select("key, name, builtin").eq("business_id", id).neq("key", "owner").order("builtin", { ascending: false }).order("created_at"),
  ]);
  const t = USERS_STRINGS[c.lang];
  const roleOptions = (roles ?? []).map((r) => ({ key: r.key as string, label: t.roles[r.key as string] ?? (r.name as string) }));

  const memberRows: MemberRow[] = (members ?? []).map((m: Record<string, unknown>) => ({
    userId: m.user_id as string, name: (m.display_name as string) || "", jobTitle: (m.job_title as string) || "",
    department: (m.department as string) || "", role: m.role as string, status: m.status as string,
    lastSignIn: (m.last_sign_in_at as string | null) ?? null, overrides: (m.override_count as number) ?? 0,
    isYou: m.user_id === user?.id,
  }));
  const inviteRows: InviteRow[] = (invites ?? []).map((i) => ({
    id: i.id as string, kind: i.kind as "link" | "kami_id", kamiId: (i.kami_id as string | null) ?? "",
    name: (i.invitee_name as string) || "", jobTitle: (i.position as string) || "", department: (i.department as string) || "",
    role: i.role_key as string, expiresAt: (i.expires_at as string | null) ?? null,
  }));

  return <UsersView lang={c.lang} theme={c.theme} header={c.header} businessId={id} members={memberRows} invites={inviteRows} roleOptions={roleOptions} />;
}
