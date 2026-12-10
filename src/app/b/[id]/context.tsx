import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { appRole } from "@/lib/apps";
import { subscriptionView, type SubRow } from "@/lib/subscription";
import { AppHeader } from "../../app-header";
import { BusinessSwitcher } from "../../business-switcher";
import { LANG_COOKIE, THEME_COOKIE, parseLang, parseTheme } from "../../login/strings";
import { LAUNCH_STRINGS } from "./launcher-strings";

// Everything the launcher and the app pages need: who is signed in, which business, their role,
// the subscription state, and the page frame (top bar with the business switcher).
export async function loadBusiness(id: string) {
  const jar = await cookies();
  const lang = parseLang(jar.get(LANG_COOKIE)?.value);
  const theme = parseTheme(jar.get(THEME_COOKIE)?.value);
  const t = LAUNCH_STRINGS[lang];

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const [{ data: rows }, { data: sub }] = await Promise.all([
    supabase.from("business_members").select("role, businesses(id, name)").eq("user_id", user?.id ?? "").eq("status", "active").order("created_at"),
    supabase.from("subscriptions").select("status, created_at, trial_ends_at, grace_days").eq("business_id", id).maybeSingle(),
  ]);

  const list = (rows ?? []).flatMap((r) => {
    const b = Array.isArray(r.businesses) ? r.businesses[0] : r.businesses;
    return b ? [{ id: b.id as string, name: b.name as string, role: r.role as string }] : [];
  });
  const current = list.find((b) => b.id === id);
  if (!current || !sub) notFound();   // not a member (or no such business)

  const role = appRole(current.role);
  const fullName = (user?.user_metadata?.full_name as string | undefined) ?? "";
  const email = user?.email ?? "";
  const header = (
    <AppHeader
      lang={lang} theme={theme} fullName={fullName} email={email}
      center={<BusinessSwitcher currentId={id} businesses={list.map((b) => ({ id: b.id, name: b.name, roleText: t.roles[appRole(b.role)] }))} labels={{ switchBiz: t.switchBiz, yourBiz: t.yourBiz, allBiz: t.allBiz, opening: t.opening }} />}
    />
  );
  return { lang, theme, role, businessName: current.name, firstName: fullName.split(/\s+/)[0] || email.split("@")[0] || "", sub: subscriptionView(sub as SubRow), header };
}
