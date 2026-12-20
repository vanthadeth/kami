import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Keeps the sign-in session fresh on every request and sends signed-out visitors to /login.
const PUBLIC_PATHS = ["/login", "/auth", "/platform/login"];
const JOIN_COOKIE = "kami-join";
const JOIN_PATH = /^\/join\/[a-f0-9]{64}$/;

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (list) => {
          list.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    },
  );

  // getUser() asks Supabase to verify the session; never trust the cookie alone.
  const { data: { user } } = await supabase.auth.getUser();
  const { pathname } = request.nextUrl;
  const isPublic = PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(p + "/"));

  if (!user && !isPublic) {
    const url = request.nextUrl.clone();
    // Console pages have their own staff sign-in, separate from the customer one.
    url.pathname = pathname.startsWith("/platform") ? "/platform/login" : "/login";
    url.search = "";
    const redirect = NextResponse.redirect(url);
    // An invite link: remember it so the person lands back on it after signing in.
    if (JOIN_PATH.test(pathname)) redirect.cookies.set(JOIN_COOKIE, pathname, { path: "/", maxAge: 3600, httpOnly: true, sameSite: "lax" });
    return redirect;
  }
  const joinNext = request.cookies.get(JOIN_COOKIE)?.value;
  if (user && pathname === "/" && joinNext && JOIN_PATH.test(joinNext)) {
    const url = request.nextUrl.clone();
    url.pathname = joinNext;
    url.search = "";
    const redirect = NextResponse.redirect(url);
    redirect.cookies.delete(JOIN_COOKIE);
    return redirect;
  }
  if (user && pathname === "/platform/login") {
    const url = request.nextUrl.clone();
    url.pathname = "/platform";
    return NextResponse.redirect(url);
  }
  if (user && pathname === "/login") {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    return NextResponse.redirect(url);
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|sw.js|offline.html|icons/).*)"],
};
