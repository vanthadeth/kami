"use server";

import { createClient } from "@/lib/supabase/server";
import { BUSINESS_TYPES, CURRENCIES, TIME_ZONES } from "@/lib/business-options";

export type CreateBusinessInput = { name: string; type: string; timeZone: string; currency: string };
export type CreateBusinessResult = { error: string } | { id: string };

// Creates a business for the signed-in user (free 90-day trial). The wizard shows the result.
export async function createBusiness(input: CreateBusinessInput): Promise<CreateBusinessResult> {
  const name = String(input.name ?? "").trim();
  if (!name) return { error: "Enter your business name." };
  if (name.length > 120) return { error: "That name is too long. Use 120 letters or fewer." };
  if (!(BUSINESS_TYPES as readonly string[]).includes(input.type)) return { error: "Choose a business type." };
  if (!TIME_ZONES.some((z) => z.id === input.timeZone)) return { error: "Choose a time zone." };
  if (!CURRENCIES.some((c) => c[0] === input.currency)) return { error: "Choose a currency." };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_business", {
    p_name: name, p_type: input.type, p_time_zone: input.timeZone, p_currency: input.currency,
  });
  if (error || !data) return { error: "We could not create your business. Please try again." };
  return { id: data as string };
}
