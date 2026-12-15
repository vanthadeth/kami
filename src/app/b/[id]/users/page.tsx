import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { loadBusiness } from "../context";
import { ErrorsProvider } from "@/lib/errors-provider";
import { pageStrings } from "@/lib/i18n";
import { USERS_EN, USERS_SHARED } from "./users-strings";
import type { RoleData, Row } from "./roles-panel";
import type { ListItem } from "./named-list-panel";
import type { PositionItem } from "./position-tree";
import { UsersView, type MemberRow, type InviteRow } from "./users-view";

// Users & roles: the owner's list of people and pending invitations.
export default async function UsersPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await loadBusiness(id);
  if (c.role !== "owner") notFound();   // owner only

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const [{ data: members }, { data: invites }, { data: roles }, { data: ovRows }, { data: reasonRows }, { data: deptRows }, { data: posRows }] = await Promise.all([
    supabase.rpc("list_business_members", { p_business_id: id }),
    supabase.from("business_invitations")
      .select("id, kind, kami_id, invitee_name, position, department, role_key, expires_at")
      .eq("business_id", id).eq("state", "pending").order("created_at", { ascending: false }),
    supabase.from("business_roles").select("key, name, description, builtin, created_at, role_permissions(app_key, can_view, can_create, can_edit, can_delete)").eq("business_id", id).order("builtin", { ascending: false }).order("created_at"),
    supabase.from("member_permissions").select("user_id, app_key, can_view, can_create, can_edit, can_delete").eq("business_id", id),
    supabase.from("business_members").select("user_id, status_reason").eq("business_id", id),   // (an error here just means no reasons yet)
    supabase.from("business_departments").select("id, name").eq("business_id", id).order("name"),
    supabase.from("business_positions").select("id, name, department_id, level").eq("business_id", id).order("name"),
  ]);
  const overrides = new Map<string, Record<string, Row>>();
  (ovRows ?? []).forEach((o) => {
    const uid = o.user_id as string;
    overrides.set(uid, { ...overrides.get(uid), [o.app_key as string]: { view: o.can_view as string, create: o.can_create as string, edit: o.can_edit as string, del: o.can_delete as string } });
  });
  const reasons = new Map((reasonRows ?? []).map((r) => [r.user_id as string, (r.status_reason as string) ?? ""]));
  const t = await pageStrings("users", USERS_EN, c.lang, USERS_SHARED);
  const roleOptions = (roles ?? []).filter((r) => r.key !== "owner").map((r) => ({ key: r.key as string, label: t.roles[r.key as string] ?? (r.name as string) }));

  const memberRows: MemberRow[] = (members ?? []).map((m: Record<string, unknown>) => ({
    userId: m.user_id as string, name: (m.display_name as string) || "", jobTitle: (m.job_title as string) || "",
    department: (m.department as string) || "", role: m.role as string, status: m.status as string,
    lastSignIn: (m.last_sign_in_at as string | null) ?? null, overrides: (m.override_count as number) ?? 0,
    isYou: m.user_id === user?.id, reason: reasons.get(m.user_id as string) ?? "", ov: overrides.get(m.user_id as string) ?? {},
  }));
  const deptCount = new Map<string, number>();
  memberRows.forEach((m) => { const k = m.department.toLowerCase(); if (k) deptCount.set(k, (deptCount.get(k) ?? 0) + 1); });
  const departments: ListItem[] = (deptRows ?? []).map((d) => ({ id: d.id as string, name: d.name as string, count: deptCount.get((d.name as string).toLowerCase()) ?? 0 }));
  const posCount = new Map<string, number>();
  memberRows.forEach((m) => { const k = m.jobTitle.toLowerCase(); if (k) posCount.set(k, (posCount.get(k) ?? 0) + 1); });
  const positions: PositionItem[] = (posRows ?? []).map((d) => ({ id: d.id as string, name: d.name as string, count: posCount.get((d.name as string).toLowerCase()) ?? 0, departmentId: (d.department_id as string | null) ?? "", level: (d.level as number) ?? 1 }));
  const counts = new Map<string, number>();
  memberRows.forEach((m) => counts.set(m.role, (counts.get(m.role) ?? 0) + 1));
  const order = ["owner", "manager", "staff"];
  const rolesData: RoleData[] = (roles ?? [])
    .map((r) => ({
      key: r.key as string, name: r.name as string, description: (r.description as string) ?? "", builtin: !!r.builtin, count: counts.get(r.key as string) ?? 0,
      perms: Object.fromEntries(((r.role_permissions as Record<string, string>[] | null) ?? []).map((p) => [p.app_key, { view: p.can_view, create: p.can_create, edit: p.can_edit, del: p.can_delete }])),
    }))
    .sort((a, b) => (order.indexOf(a.key) + 1 || 99) - (order.indexOf(b.key) + 1 || 99));
  const inviteRows: InviteRow[] = (invites ?? []).map((i) => ({
    id: i.id as string, kind: i.kind as "link" | "kami_id", kamiId: (i.kami_id as string | null) ?? "",
    name: (i.invitee_name as string) || "", jobTitle: (i.position as string) || "", department: (i.department as string) || "",
    role: i.role_key as string, expiresAt: (i.expires_at as string | null) ?? null,
  }));

  return (
    <ErrorsProvider lang={c.lang}>
      <UsersView lang={c.lang} t={t} theme={c.theme} header={c.header} businessId={id} members={memberRows} invites={inviteRows} roleOptions={roleOptions} rolesData={rolesData} departments={departments} positions={positions} />
    </ErrorsProvider>
  );
}
