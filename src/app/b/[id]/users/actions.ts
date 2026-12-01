"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type InviteResult = { token: string } | { ok: true } | { error: string };

// The database raises short, plain messages for the things a person can fix; anything else is generic.
const FRIENDLY = /Enter a|10 letters|one owner|does not exist|No one has|already|Only the owner|Only a pending|No pending|No such/i;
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
