import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { AppAccess } from "@/lib/apps";
import { customRoleNames } from "@/lib/roles";
import { subscriptionView, type SubRow } from "@/lib/subscription";
import { AppHeader } from "../../app-header";
import { BusinessSwitcher } from "../../business-switcher";
import { LANG_COOKIE, THEME_COOKIE, parseLang, parseTheme } from "../../login/strings";
import { pageStrings } from "@/lib/i18n";
import { APPS_EN } from "@/lib/apps";
import { LAUNCH_EN, LAUNCH_SHARED } from "./launcher-strings";

// Everything the launcher and the app pages need: who is signed in, which business, their role,
// the subscription state, and the page frame (top bar with the business switcher).
export async function loadBusiness(id: string) {
  const jar = await cookies();
  const lang = parseLang(jar.get(LANG_COOKIE)?.value);
  const theme = parseTheme(jar.get(THEME_COOKIE)?.value);
  const t = await pageStrings("launcher", LAUNCH_EN, lang, LAUNCH_SHARED);
  const appText: Record<string, string> = await pageStrings("apps", APPS_EN, lang);
  const roleNamesText: Record<string, string> = t.roles;

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const [{ data: rows }, { data: sub }] = await Promise.all([
    supabase.from("business_members").select("role, position, businesses(id, name)").eq("user_id", user?.id ?? "").eq("status", "active").order("created_at"),
    supabase.from("subscriptions").select("status, created_at, trial_ends_at, grace_days").eq("business_id", id).maybeSingle(),
  ]);

  const list = (rows ?? []).flatMap((r) => {
    const b = Array.isArray(r.businesses) ? r.businesses[0] : r.businesses;
    return b ? [{ id: b.id as string, name: b.name as string, role: r.role as string }] : [];
  });
  const current = list.find((b) => b.id === id);
  if (!current || !sub) notFound();   // not a member (or no such business)

  // What this person may do in each app (their role, plus any override), and custom role names.
  const [{ data: acc }, roleNames] = await Promise.all([
    supabase.rpc("my_access", { p_business_id: id }),
    customRoleNames(supabase, list),
  ]);
  const access: AppAccess = Object.fromEntries((acc ?? []).map((a: Record<string, string>) => [a.app_key, { view: a.can_view, create: a.can_create, edit: a.can_edit, del: a.can_delete }]));
  const roleText = (b: { id: string; role: string }) => roleNamesText[b.role] ?? roleNames.get(`${b.id}/${b.role}`) ?? b.role;
  const fullName = (user?.user_metadata?.full_name as string | undefined) ?? "";
  const email = user?.email ?? "";
  const position = ((rows ?? []).find((r) => { const b = Array.isArray(r.businesses) ? r.businesses[0] : r.businesses; return b?.id === id; })?.position as string | null | undefined)?.trim() ?? "";
  const header = (
    <AppHeader
      lang={lang} theme={theme} fullName={fullName} email={email} position={position}
      center={<BusinessSwitcher currentId={id} businesses={list.map((b) => ({ id: b.id, name: b.name, roleText: roleText(b) }))} labels={{ switchBiz: t.switchBiz, yourBiz: t.yourBiz, allBiz: t.allBiz, opening: t.opening }} />}
    />
  );
  return { t, appText, userId: user?.id ?? "", lang, theme, fullName, email, role: current.role, roleText: roleText(current), isOwner: current.role === "owner", access, businessName: current.name, firstName: fullName.split(/\s+/)[0] || email.split("@")[0] || "", sub: subscriptionView(sub as SubRow), header };
}
