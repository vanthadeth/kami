"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { toReq, type LeaveKind, type LeavePart, type Req } from "./leave-format";

export type LeaveResult = { req: Req } | { error: string };

const UUID = /^[0-9a-f-]{36}$/i;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const KINDS = ["annual", "sick", "unpaid"];
const PARTS = ["full", "first", "second"];

// The database checks everything that matters (overlap, balance, who may do what); these only stop malformed input.
function bad(kind: string, from: string, to: string, part: string) {
  return !KINDS.includes(kind) || !PARTS.includes(part) || !DAY.test(from) || !DAY.test(to);
}
// "Not enough leave days left" and "You already have leave on those days" are safe to show; anything else is a generic failure.
const SAFE = ["Not enough leave days left", "You already have leave on those days", "The end date is before the start date"];
const fail = (message?: string): LeaveResult => ({ error: SAFE.find((s) => message?.includes(s)) ?? "" });

export async function requestLeave(businessId: string, kind: LeaveKind, from: string, to: string, part: LeavePart): Promise<LeaveResult> {
  if (!UUID.test(businessId) || bad(kind, from, to, part)) return fail();
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("request_leave", { p_business_id: businessId, p_kind: kind, p_from: from, p_to: to, p_part: part });
  if (error || !data) return fail(error?.message);
  revalidatePath(`/b/${businessId}/me/leave`);
  return { req: toReq(data) };
}

export async function editLeave(businessId: string, id: string, kind: LeaveKind, from: string, to: string, part: LeavePart): Promise<LeaveResult> {
  if (!UUID.test(businessId) || !UUID.test(id) || bad(kind, from, to, part)) return fail();
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("edit_leave", { p_id: id, p_kind: kind, p_from: from, p_to: to, p_part: part });
  if (error || !data) return fail(error?.message);
  revalidatePath(`/b/${businessId}/me/leave`);
  return { req: toReq(data) };
}

export async function voidLeave(businessId: string, id: string): Promise<LeaveResult> {
  if (!UUID.test(businessId) || !UUID.test(id)) return fail();
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("void_leave", { p_id: id });
  if (error || !data) return fail(error?.message);
  revalidatePath(`/b/${businessId}/me/leave`);
  return { req: toReq(data) };
}
