"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const CONSOLE_NEXT_COOKIE = "kami-console-next";

// Starts Google sign-in for the platform console. A short-lived cookie tells /auth/callback
// to open the console afterwards (a cookie, so the Supabase redirect address stays unchanged).
export async function signInToConsole() {
  const h = await headers();
  const proto = h.get("x-forwarded-proto") ?? "http";
  const host = h.get("x-forwarded-host") ?? h.get("host");

  (await cookies()).set(CONSOLE_NEXT_COOKIE, "1", { path: "/", maxAge: 600, httpOnly: true, sameSite: "lax" });

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${proto}://${host}/auth/callback` },
  });
  if (error || !data.url) redirect("/platform/login?error=1");
  redirect(data.url);
}
