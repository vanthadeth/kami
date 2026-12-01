"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type JoinResult = { businessId: string } | { ok: true } | { error: string };

const FRIENDLY = /expired or was already used|already in this business|no longer available|Sign in first/i;
const fail = (m: string | undefined): { error: string } => ({ error: m && FRIENDLY.test(m) ? m : "Something went wrong. Try again." });

export async function acceptInviteLink(token: string): Promise<JoinResult> {
  if (!/^[a-f0-9]{64}$/.test(token)) return { error: "This link has expired or was already used" };
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("accept_invite_link", { p_token: token });
  if (error || typeof data !== "string") return fail(error?.message);
  revalidatePath("/");
  return { businessId: data };
}

export async function acceptKamiIdInvite(invitationId: string): Promise<JoinResult> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("accept_kami_id_invite", { p_invitation_id: invitationId });
  if (error || typeof data !== "string") return fail(error?.message);
  revalidatePath("/");
  return { businessId: data };
}

export async function declineKamiIdInvite(invitationId: string): Promise<JoinResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("decline_kami_id_invite", { p_invitation_id: invitationId });
  if (error) return fail(error.message);
  revalidatePath("/");
  return { ok: true };
}
