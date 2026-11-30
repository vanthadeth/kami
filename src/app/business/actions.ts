"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Creates a business for the signed-in user (free 90-day trial) and returns to the home page.
export async function createBusiness(_prev: { error: string | null }, formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return { error: "Enter your business name." };
  if (name.length > 120) return { error: "That name is too long. Use 120 letters or fewer." };

  const supabase = await createClient();
  const { error } = await supabase.rpc("create_business", { p_name: name });
  if (error) return { error: "We could not create your business. Please try again." };
  redirect("/");
}
