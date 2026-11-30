"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type SuspendState = { error: string | null; done: boolean };

// Suspend or reactivate. The database checks the permission and writes the reason to the log.
export async function setSuspended(_prev: SuspendState, formData: FormData): Promise<SuspendState> {
  const id = String(formData.get("id") ?? "");
  const suspend = formData.get("suspend") === "true";
  const reason = String(formData.get("reason") ?? "").trim();
  if (reason.length < 3) return { error: "Write a reason (at least 3 letters).", done: false };

  const supabase = await createClient();
  const { error } = await supabase.rpc("platform_set_business_suspended", {
    p_business_id: id, p_suspend: suspend, p_reason: reason,
  });
  if (error) return { error: "You cannot make this change, or it is already done.", done: false };
  revalidatePath(`/platform/businesses/${id}`);
  revalidatePath("/platform/businesses");
  return { error: null, done: true };
}
