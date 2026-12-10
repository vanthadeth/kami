"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type InviteResult = { token: string } | { ok: true } | { error: string };

// The database raises short, plain messages for the things a person can fix; anything else is generic.
const FRIENDLY = /Choose a level|positions in this department|None or All|They already|Enter a|already exists|can't be|owner role|owner only|further than View|Move the people|Cancel the pending|10 letters|one owner|does not exist|No one has|already|Only the owner|Only a pending|No pending|No such/i;
const fail = (message: string | undefined): { error: string } => ({ error: message && FRIENDLY.test(message) ? message : "Something went wrong. Try again." });

export async function createLinkInvite(businessId: string, input: { name: string; position: string; department: string; role: string }): Promise<InviteResult> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_invite_link", {
    p_business_id: businessId, p_name: input.name, p_position: input.position, p_department: input.department, p_role_key: input.role,
  });
  if (error || typeof data !== "string") return fail(error?.message);
  revalidatePath(`/b/${businessId}/users`);
  return { token: data };
}

export async function createKamiIdInvite(businessId: string, input: { kamiId: string; role: string }): Promise<InviteResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("create_kami_id_invite", { p_business_id: businessId, p_kami_id: input.kamiId, p_role_key: input.role });
  if (error) return fail(error.message);
  revalidatePath(`/b/${businessId}/users`);
  return { ok: true };
}

export async function renewLink(businessId: string, invitationId: string): Promise<InviteResult> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("renew_invite_link", { p_invitation_id: invitationId });
  if (error || typeof data !== "string") return fail(error?.message);
  revalidatePath(`/b/${businessId}/users`);
  return { token: data };
}

export async function revokeInvite(businessId: string, invitationId: string): Promise<InviteResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("revoke_invitation", { p_invitation_id: invitationId });
  if (error) return fail(error.message);
  revalidatePath(`/b/${businessId}/users`);
  return { ok: true };
}

export type RoleResult = { ok: true; key?: string } | { error: string };

export async function createRole(businessId: string, input: { name: string; description: string; from: string }): Promise<RoleResult> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_role", { p_business_id: businessId, p_name: input.name, p_description: input.description, p_from_key: input.from });
  if (error || typeof data !== "string") return fail(error?.message);
  revalidatePath(`/b/${businessId}/users`);
  return { ok: true, key: data };
}

export async function updateRole(businessId: string, key: string, input: { name: string; description: string }): Promise<RoleResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("update_role", { p_business_id: businessId, p_key: key, p_name: input.name, p_description: input.description });
  if (error) return fail(error.message);
  revalidatePath(`/b/${businessId}/users`);
  return { ok: true };
}

export async function deleteRole(businessId: string, key: string): Promise<RoleResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("delete_role", { p_business_id: businessId, p_key: key });
  if (error) return fail(error.message);
  revalidatePath(`/b/${businessId}/users`);
  return { ok: true };
}

// Departments ---------------------------------------------------------------------------------

export async function createDepartment(businessId: string, name: string): Promise<RoleResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("create_department", { p_business_id: businessId, p_name: name });
  if (error) return fail(error.message);
  revalidatePath(`/b/${businessId}/users`);
  return { ok: true };
}

export async function renameDepartment(businessId: string, id: string, name: string): Promise<RoleResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("rename_department", { p_business_id: businessId, p_id: id, p_name: name });
  if (error) return fail(error.message);
  revalidatePath(`/b/${businessId}/users`);
  return { ok: true };
}

export async function deleteDepartment(businessId: string, id: string): Promise<RoleResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("delete_department", { p_business_id: businessId, p_id: id });
  if (error) return fail(error.message);
  revalidatePath(`/b/${businessId}/users`);
  return { ok: true };
}

// Positions -----------------------------------------------------------------------------------

export type PositionInput = { name: string; departmentId: string; level: number };

export async function createPosition(businessId: string, input: PositionInput): Promise<RoleResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("create_position", { p_business_id: businessId, p_name: input.name, p_department_id: input.departmentId || null, p_level: input.level });
  if (error) return fail(error.message);
  revalidatePath(`/b/${businessId}/users`);
  return { ok: true };
}

export async function updatePosition(businessId: string, id: string, input: PositionInput): Promise<RoleResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("update_position", { p_business_id: businessId, p_id: id, p_name: input.name, p_department_id: input.departmentId || null, p_level: input.level });
  if (error) return fail(error.message);
  revalidatePath(`/b/${businessId}/users`);
  return { ok: true };
}

export async function deletePosition(businessId: string, id: string): Promise<RoleResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("delete_position", { p_business_id: businessId, p_id: id });
  if (error) return fail(error.message);
  revalidatePath(`/b/${businessId}/users`);
  return { ok: true };
}

// Managing one person ------------------------------------------------------------------------

export async function updateMember(businessId: string, userId: string, input: { position: string; department: string; role: string }): Promise<RoleResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("update_member", {
    p_business_id: businessId, p_user_id: userId, p_position: input.position, p_department: input.department, p_role_key: input.role,
  });
  if (error) return fail(error.message);
  revalidatePath(`/b/${businessId}/users`);
  return { ok: true };
}

export async function setMemberStatus(businessId: string, userId: string, status: "active" | "suspended" | "discharged", reason: string): Promise<RoleResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("set_member_status", { p_business_id: businessId, p_user_id: userId, p_status: status, p_reason: reason });
  if (error) return fail(error.message);
  revalidatePath(`/b/${businessId}/users`);
  return { ok: true };
}

// An override for one app. Pass null to go back to the role's default (one app, or every app when app is null).
export async function setMemberPermission(businessId: string, userId: string, app: string, row: { view: string; create: string; edit: string; del: string } | null): Promise<RoleResult> {
  const supabase = await createClient();
  const { error } = row
    ? await supabase.rpc("set_member_permission", { p_business_id: businessId, p_user_id: userId, p_app: app, p_view: row.view, p_create: row.create, p_edit: row.edit, p_delete: row.del })
    : await supabase.rpc("clear_member_permission", { p_business_id: businessId, p_user_id: userId, p_app: app });
  if (error) return fail(error.message);
  return { ok: true };   // the dialog already shows the new value; the list refreshes when it closes
}

export async function resetMemberPermissions(businessId: string, userId: string): Promise<RoleResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("clear_member_permission", { p_business_id: businessId, p_user_id: userId, p_app: null });
  if (error) return fail(error.message);
  return { ok: true };
}

export async function setRolePermission(businessId: string, key: string, app: string, row: { view: string; create: string; edit: string; del: string }): Promise<RoleResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("set_role_permission", {
    p_business_id: businessId, p_key: key, p_app: app, p_view: row.view, p_create: row.create, p_edit: row.edit, p_delete: row.del,
  });
  if (error) return fail(error.message);
  return { ok: true };   // no page refresh: the table already shows the new value
}
