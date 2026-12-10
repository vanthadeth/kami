"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type ProfileInput = {
  name: string; gender: string; dob: string; dobVisible: boolean;
  e1Name: string; e1Rel: string; e1Phone: string; e2Name: string; e2Rel: string; e2Phone: string;
};
export type ProfileResult = { ok: true } | { error: string };

const FRIENDLY = /Enter your name|Enter a shorter name|Choose a gender|real date of birth|name, relationship and phone|real phone number/i;

export async function saveProfile(input: ProfileInput): Promise<ProfileResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("update_my_profile", {
    p_name: input.name, p_gender: input.gender || null, p_dob: input.dob || null, p_dob_visible: input.dobVisible,
    p_e1_name: input.e1Name, p_e1_rel: input.e1Rel, p_e1_phone: input.e1Phone,
    p_e2_name: input.e2Name, p_e2_rel: input.e2Rel, p_e2_phone: input.e2Phone,
  });
  if (error) return { error: FRIENDLY.test(error.message) ? error.message : "Something went wrong. Try again." };
  revalidatePath("/", "layout");
  return { ok: true };
}
