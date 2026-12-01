import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { HomeView } from "./home-view";
import { LANG_COOKIE, THEME_COOKIE, parseLang, parseTheme } from "./login/strings";

// Home: pick the business to go into, or create the first one.
export default async function Home() {
  const jar = await cookies();
  const lang = parseLang(jar.get(LANG_COOKIE)?.value);
  const theme = parseTheme(jar.get(THEME_COOKIE)?.value);

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: rows } = await supabase
    .from("business_members")
    .select("role, businesses(id, name, created_at)")
    .eq("user_id", user?.id ?? "")   // owners can also read their team's rows: keep only their own
    .order("created_at");

  const dayAgo = Date.now() - 24 * 60 * 60 * 1000;
  const businesses = (rows ?? []).flatMap((r) => {
    const b = Array.isArray(r.businesses) ? r.businesses[0] : r.businesses;
    return b ? [{ id: b.id as string, name: b.name as string, role: r.role as string, isNew: new Date(b.created_at as string).getTime() > dayAgo }] : [];
  });

  return (
    <HomeView
      lang={lang} theme={theme} businesses={businesses}
      fullName={(user?.user_metadata?.full_name as string | undefined) ?? ""} email={user?.email ?? ""}
    />
  );
}
