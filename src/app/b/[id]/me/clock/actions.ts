"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { dayRow, type DayRow } from "./attendance-format";

export type ClockResult = { row: DayRow } | { error: true };

// Clock in or out for today. The database decides everything (one clock-in a day, late minutes, read only businesses).
async function run(businessId: string, fn: "clock_in" | "clock_out"): Promise<ClockResult> {
  if (!/^[0-9a-f-]{36}$/i.test(businessId)) return { error: true };
  const supabase = await createClient();
  const { data, error } = await supabase.rpc(fn, { p_business_id: businessId });
  if (error || !data) return { error: true };
  const { data: b } = await supabase.from("businesses").select("time_zone").eq("id", businessId).maybeSingle();
  revalidatePath(`/b/${businessId}/me/clock`);
  return { row: dayRow(data, (b?.time_zone as string | undefined) ?? "Asia/Phnom_Penh") };
}
export async function clockIn(businessId: string): Promise<ClockResult> {
  return run(businessId, "clock_in");
}
export async function clockOut(businessId: string): Promise<ClockResult> {
  return run(businessId, "clock_out");
}
