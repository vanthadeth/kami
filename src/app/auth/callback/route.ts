import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { cookies } from "next/headers";

// Google sends the person back here with a one-time code; swap it for a session.
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const proto = request.headers.get("x-forwarded-proto") ?? "https";
      const host = request.headers.get("x-forwarded-host");
      const base = host ? `${proto}://${host}` : origin;
      // Staff who started from /platform/login go straight to the console.
      const jar = await cookies();
      const toConsole = jar.get("kami-console-next")?.value === "1";
      const res = NextResponse.redirect(`${base}${toConsole ? "/platform" : "/"}`);
      if (toConsole) res.cookies.delete("kami-console-next");
      return res;
    }
  }
  const failedFromConsole = (await cookies()).get("kami-console-next")?.value === "1";
  return NextResponse.redirect(`${origin}${failedFromConsole ? "/platform/login" : "/login"}?error=1`);
}
