"use server";

import { createClient } from "@/lib/supabase/server";

// Marks one of your rewards as read. The database only touches your own rows.
export async function readReward(id: string): Promise<boolean> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return false;
  const supabase = await createClient();
  const { error } = await supabase.rpc("read_reward", { p_id: id });
  return !error;
}
