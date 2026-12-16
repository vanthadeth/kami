import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { customRoleNames } from "@/lib/roles";
import { subscriptionView, type SubRow } from "@/lib/subscription";
import { pageStrings } from "@/lib/i18n";
import { HOME_EN, HOME_SHARED } from "../home-strings";
import { HomeView } from "../home-view";
import { LANG_COOKIE, THEME_COOKIE, parseLang, parseTheme } from "../login/strings";

// Home: pick the business to go into, or create the first one.
export default async function Home() {
  const jar = await cookies();
  const lang = parseLang(jar.get(LANG_COOKIE)?.value);
  const theme = parseTheme(jar.get(THEME_COOKIE)?.value);

  const t = await pageStrings("home", HOME_EN, lang, HOME_SHARED);
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: rows } = await supabase
    .from("business_members")
    .select("role, businesses(id, name, created_at)")
    .eq("user_id", user?.id ?? "")   // owners can also read their team's rows: keep only their own
    .eq("status", "active")          // suspended or discharged people don't see the business
    .order("created_at");

  const dayAgo = Date.now() - 24 * 60 * 60 * 1000;
  const mine = (rows ?? []).flatMap((r) => {
    const b = Array.isArray(r.businesses) ? r.businesses[0] : r.businesses;
    return b ? [{ id: b.id as string, role: r.role as string }] : [];
  });
  const roleNames = await customRoleNames(supabase, mine);   // custom roles show their own name
  const { data: subs } = await supabase.from("subscriptions").select("business_id, status, created_at, trial_ends_at, grace_days").in("business_id", mine.map((m) => m.id));
  const subOf = new Map((subs ?? []).map((s) => [s.business_id as string, s as unknown as SubRow]));
  const businesses = (rows ?? []).flatMap((r) => {
    const b = Array.isArray(r.businesses) ? r.businesses[0] : r.businesses;
    if (!b) return [];
    const sub = subOf.get(b.id as string);
    const view = sub ? subscriptionView(sub) : null;   // no subscription row: show no status rather than a wrong one
    return [{
      id: b.id as string, name: b.name as string, role: roleNames.get(`${b.id}/${r.role}`) ?? (r.role as string),
      isNew: new Date(b.created_at as string).getTime() > dayAgo,
      phase: view?.phase ?? null, daysLeft: view?.daysLeft ?? 0, progress: view?.progress ?? 0,
    }];
  });

  const { data: reqs } = await supabase.rpc("my_invitations");   // requests sent to my KAMI ID
  const requests = (reqs ?? []).map((r: Record<string, unknown>) => ({
    id: r.id as string, businessName: r.business_name as string, roleKey: r.role_key as string, roleName: r.role_name as string,
  }));

  return (
    <HomeView
      lang={lang} theme={theme} t={t} businesses={businesses} requests={requests}
      fullName={(user?.user_metadata?.full_name as string | undefined) ?? ""} email={user?.email ?? ""}
    />
  );
}
