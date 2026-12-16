import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

// POST only, so a link on another site cannot sign you out.
export async function POST(request: NextRequest) {
  const supabase = await createClient();
  await supabase.auth.signOut();
  // Staff signing out of the console go back to the console sign-in.
  const fromConsole = new URL(request.headers.get("referer") ?? request.url).pathname.startsWith("/platform");
  return NextResponse.redirect(new URL(fromConsole ? "/platform/login" : "/login", request.url), { status: 303 });
}
