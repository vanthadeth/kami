import { PendingLink } from "@/components/pending-link";
import { AppHeader } from "./app-header";
import { fill, plural } from "@/lib/fill";
import { initials, logoColor, type HomeStrings } from "./home-strings";
import { InviteButtons } from "./invite-requests";
import type { LangId } from "./login/strings";

const focus = "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#00A8FF]";

export type HomeRequest = { id: string; businessName: string; roleKey: string; roleName: string };
export type HomeBusiness = { id: string; name: string; role: string; isNew: boolean };

function Plus({ size, className = "" }: { size: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true" className={className}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

export function HomeView({
  lang, theme, t, businesses, requests, fullName, email,
}: { lang: LangId; t: HomeStrings; theme: "light" | "dark"; businesses: HomeBusiness[]; requests: HomeRequest[]; fullName: string; email: string }) {
  const roleNames: Record<string, string> = t.roleNames;
  const roles: Record<string, string> = t.roles;
  const firstName = fullName.split(/\s+/)[0] || email.split("@")[0] || t.there;
  const has = businesses.length > 0;

  return (
    <main data-theme={theme} lang={lang} className="flex min-h-dvh flex-col bg-(--k-bg) text-(--k-text)">
      <AppHeader lang={lang} theme={theme} fullName={fullName} email={email} />

      <div className="mx-auto flex w-full max-w-[960px] flex-1 flex-col gap-6 px-4 pb-12 pt-8 md:px-10">
        {requests.length > 0 && (
          <section aria-labelledby="inv-h" className="flex flex-col gap-3">
            <div className="flex flex-col gap-0.5">
              <h2 id="inv-h" className="text-xl font-bold leading-7">{t.inviteTitle}</h2>
              <p className="text-sm text-(--k-muted)">{t.inviteSub}</p>
            </div>
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-3.5">
              {requests.map((r) => (
                <li key={r.id} className="flex flex-col gap-3 rounded-[18px] border border-(--k-link) bg-(--k-card) p-[18px]">
                  <span className="text-base font-semibold leading-6">{fill(t.inviteText, { biz: r.businessName, role: roleNames[r.roleKey] ?? r.roleName })}</span>
                  <InviteButtons id={r.id} labels={{ accept: t.accept, decline: t.decline, failed: t.failed }} />
                </li>
              ))}
            </ul>
          </section>
        )}
        <section aria-labelledby="home-h" className="kami-enter flex flex-col gap-5">
          <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
            <div className="flex min-w-60 flex-1 flex-col gap-1">
              <h1 id="home-h" className="text-[26px] font-bold leading-[34px]">{has ? t.chooseTitle : fill(t.emptyTitle, { name: firstName })}</h1>
              <p className="text-[15px] leading-[22px] text-(--k-muted)">{has ? fill(plural(businesses.length, t.chooseSub_one, t.chooseSub), { n: businesses.length }) : t.emptySub}</p>
            </div>
            {has && (
              <PendingLink href="/business/new" status={t.opening} icon={<Plus size={20} />}
                className={`flex h-[52px] w-full items-center justify-center gap-2 rounded-[14px] bg-(--k-btn) px-5 text-base font-semibold text-(--k-btn-text) sm:w-auto ${focus}`}>
                <span>{t.create}</span>
              </PendingLink>
            )}
          </div>

          {has ? (
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-3.5">
              {businesses.map((b) => (
                <li key={b.id} className="flex">
                  <PendingLink href={`/b/${b.id}`} status={t.opening} iconAt="end"
                    icon={<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0 text-(--k-muted)"><path d="M9 6l6 6-6 6" /></svg>}
                    className={`flex min-h-[84px] min-w-0 flex-1 items-center gap-3 rounded-[18px] bg-(--k-card) p-[18px] shadow-[0_1px_2px_rgba(15,42,68,0.06)] transition-[transform,box-shadow] duration-200 hover:-translate-y-[3px] hover:shadow-[0_10px_24px_rgba(15,42,68,0.22)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${b.isNew ? "border-2 border-[#00A8FF] p-[17px]" : "border border-(--k-line2)"} ${focus}`}>
                    <span aria-hidden="true" style={{ background: logoColor(b.name) }} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[15px] font-bold text-[#0B1F33]">{initials(b.name)}</span>
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="truncate text-[17px] font-bold">{b.name}</span>
                      <span className="text-[13px] text-(--k-muted)">{roles[b.role] ?? b.role}</span>
                    </span>
                    {b.isNew && <span className="rounded-full bg-(--k-tint) px-2 py-1 text-xs font-semibold text-(--k-link)">{t.newTag}</span>}
                  </PendingLink>
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex flex-col items-center gap-5">
              <svg width="132" height="98" viewBox="0 0 160 120" fill="none" aria-hidden="true">
                <rect x="20" y="96" width="120" height="4" rx="2" fill="var(--k-line)" />
                <path d="M38 52h84v44H38z" fill="var(--k-tint)" stroke="var(--k-link)" strokeWidth="2.5" strokeLinejoin="round" />
                <path d="M32 52l8-22h80l8 22z" fill="var(--k-card)" stroke="var(--k-link)" strokeWidth="2.5" strokeLinejoin="round" />
                <rect x="70" y="72" width="20" height="24" rx="2" fill="var(--k-card)" stroke="var(--k-link)" strokeWidth="2.5" />
                <circle cx="124" cy="28" r="14" fill="#00A8FF" />
                <path d="M124 21v14M117 28h14" stroke="#0B1F33" strokeWidth="3" strokeLinecap="round" />
                <path d="M148 8v8M144 12h8" stroke="#00A8FF" strokeWidth="2" strokeLinecap="round" />
                <path d="M100 10v6M97 13h6" stroke="#22C55E" strokeWidth="2" strokeLinecap="round" />
                <path d="M146 48v6M143 51h6" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
              </svg>
              <section aria-labelledby="mk-h" className="flex w-full max-w-[480px] flex-col gap-3.5 rounded-[20px] bg-(--k-btn) p-[22px] text-(--k-btn-text)">
                <span aria-hidden="true" className="flex h-11 w-11 items-center justify-center rounded-xl bg-(--k-btn-text) text-(--k-btn)"><Plus size={22} /></span>
                <div className="flex flex-1 flex-col gap-1">
                  <h2 id="mk-h" className="text-xl font-bold leading-7">{t.createCardTitle}</h2>
                  <p className="text-sm leading-5 opacity-90">{t.createCardDesc}</p>
                </div>
                <PendingLink href="/business/new" status={t.opening} iconAt="end"
                  icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="M13 6l6 6-6 6" /></svg>}
                  className={`flex h-[52px] items-center justify-center gap-2 rounded-[14px] bg-(--k-btn-text) text-base font-bold text-(--k-btn) ${focus}`}>
                  <span>{t.create}</span>
                </PendingLink>
              </section>
              <span className="rounded-full bg-(--k-ok-bg) px-3 py-1.5 text-[13px] font-semibold text-(--k-ok-text)">{t.emptyTrial}</span>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
