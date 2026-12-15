import { PendingLink } from "@/components/pending-link";
import { dateLocale } from "@/lib/locale";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { AppHeader } from "../../app-header";
import { HOME_EN, HOME_SHARED } from "../../home-strings";
import { InviteButtons } from "../../invite-requests";
import { LANG_COOKIE, THEME_COOKIE, parseLang, parseTheme } from "../../login/strings";
import { fill } from "@/lib/fill";
import { pageStrings } from "@/lib/i18n";
import { JOIN_EN, JOIN_SHARED } from "./join-strings";

// The page an invite link opens. Signed-out visitors are sent to sign in first (see the middleware).
export default async function JoinPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const jar = await cookies();
  const lang = parseLang(jar.get(LANG_COOKIE)?.value);
  const theme = parseTheme(jar.get(THEME_COOKIE)?.value);
  const t = await pageStrings("join", JOIN_EN, lang, JOIN_SHARED);
  const home = await pageStrings("home", HOME_EN, lang, HOME_SHARED);

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data } = /^[a-f0-9]{64}$/.test(token) ? await supabase.rpc("preview_invite_link", { p_token: token }) : { data: null };
  const inv = Array.isArray(data) ? data[0] : null;
  const roleName = inv ? ((home.roleNames as Record<string, string>)[inv.role_key as string] ?? (inv.role_name as string)) : "";
  const fmt = (iso: string) => new Date(iso).toLocaleDateString(dateLocale(lang), { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Phnom_Penh" });
  const rows: [string, string][] = inv
    ? ([[t.business, inv.business_name], [t.role, roleName], [t.position, inv.job_title], [t.department, inv.department], [t.expires, fmt(inv.expires_at)]] as [string, string][]).filter(([, v]) => v)
    : [];

  return (
    <main data-theme={theme} lang={lang} className="flex min-h-dvh flex-col bg-(--k-bg) text-(--k-text)">
      <AppHeader lang={lang} theme={theme} fullName={(user?.user_metadata?.full_name as string | undefined) ?? ""} email={user?.email ?? ""} />
      <div className="mx-auto flex w-full max-w-[520px] flex-1 flex-col gap-5 px-4 pb-12 pt-8 md:px-6">
        {inv ? (
          <section aria-labelledby="join-h" className="flex flex-col gap-5 rounded-[20px] bg-(--k-card) p-5 shadow-[0_1px_2px_rgba(15,42,68,0.06)] md:p-6">
            <div className="flex flex-col gap-1">
              <h1 id="join-h" className="text-[24px] font-bold leading-8">{fill(t.title, { biz: inv.business_name as string })}</h1>
              <p className="text-[15px] leading-[22px] text-(--k-muted)">{inv.already_member ? t.alreadySub : fill(t.sub, { role: roleName })}</p>
            </div>
            <dl className="flex flex-col overflow-hidden rounded-xl border border-(--k-line2)">
              {rows.map(([k, v], i) => (
                <div key={k} className={`flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 px-4 py-3 ${i > 0 ? "border-t border-(--k-line2)" : ""}`}>
                  <dt className="text-sm text-(--k-muted)">{k}</dt>
                  <dd className="text-[15px] font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
            {inv.already_member ? (
              <PendingLink href="/" status={home.opening} iconAt="end" className="flex h-12 items-center justify-center gap-2 rounded-xl bg-(--k-btn) px-5 text-base font-semibold text-(--k-btn-text) focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#00A8FF]"><span>{t.goHome}</span></PendingLink>
            ) : (
              <InviteButtons token={token} canDecline={false} labels={{ accept: home.accept, decline: home.decline, failed: home.failed }} />
            )}
          </section>
        ) : (
          <section aria-labelledby="bad-h" className="flex flex-col gap-3 rounded-[20px] bg-(--k-card) p-5 shadow-[0_1px_2px_rgba(15,42,68,0.06)] md:p-6">
            <h1 id="bad-h" className="text-[24px] font-bold leading-8">{t.badTitle}</h1>
            <p className="text-[15px] leading-[22px] text-(--k-muted)">{t.badSub}</p>
            <PendingLink href="/" status={home.opening} iconAt="end" className="flex h-12 items-center justify-center gap-2 rounded-xl border border-(--k-line) px-5 text-base font-semibold text-(--k-text) focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#00A8FF]"><span>{t.goHome}</span></PendingLink>
          </section>
        )}
      </div>
    </main>
  );
}
