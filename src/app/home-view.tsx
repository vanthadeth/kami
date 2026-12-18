import { PendingLink } from "@/components/pending-link";
import { AppHeader } from "./app-header";
import { fill, plural } from "@/lib/fill";
import { initials, logoColor, type HomeStrings } from "./home-strings";
import { InviteButtons } from "./invite-requests";
import type { LangId } from "./login/strings";
import { focus } from "@/components/kit/styles";
import { PageShell } from "@/components/kit/page-shell";
import { chipClass, type ChipTone } from "@/components/kit/chip";
import type { SubPhase } from "@/lib/subscription";


export type HomeRequest = { id: string; businessName: string; roleKey: string; roleName: string };
export type HomeBusiness = { id: string; name: string; role: string; isNew: boolean; phase: SubPhase | null; daysLeft: number; progress: number };

function Plus({ size, className = "" }: { size: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true" className={className}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

const TONE: Record<SubPhase, ChipTone> = { trial: "ok", ending: "warn", grace: "grace", readonly: "readonly", paused: "readonly", paid: "ok" };
const BAR: Record<SubPhase, string> = { trial: "#22C55E", ending: "#F59E0B", grace: "#F97316", readonly: "#94A3B8", paused: "#94A3B8", paid: "#22C55E" };

// What the status chip says, e.g. "Free trial · 28 days left".
function statusText(t: HomeStrings, b: HomeBusiness): string {
  switch (b.phase) {
    case "trial": case "ending": return fill(plural(b.daysLeft, t.trialLeft_one, t.trialLeft), { n: b.daysLeft });
    case "grace": return fill(plural(b.daysLeft, t.graceLeft_one, t.graceLeft), { n: b.daysLeft });
    case "readonly": return t.readOnly;
    case "paused": return t.paused;
    case "paid": return t.paid;
    default: return "";
  }
}

function Status({ t, b, onDark = false }: { t: HomeStrings; b: HomeBusiness; onDark?: boolean }) {
  if (!b.phase) return null;
  return (
    <span className="flex flex-col gap-2">
      <span className={`${chipClass(TONE[b.phase])} self-start !h-auto py-[5px] text-[13px]`}>{statusText(t, b)}</span>
      <span aria-hidden="true" className={`h-1.5 overflow-hidden rounded-full ${onDark ? "bg-white/20" : "bg-(--k-line2)"}`}>
        <span className="block h-full rounded-full" style={{ width: `${Math.round(b.progress * 100)}%`, background: BAR[b.phase] }} />
      </span>
    </span>
  );
}

function Logo({ name, size }: { name: string; size: "md" | "lg" }) {
  return (
    <span aria-hidden="true" style={{ background: logoColor(name) }}
      className={`flex shrink-0 items-center justify-center font-bold text-[#0B1F33] ${size === "lg" ? "h-14 w-14 rounded-2xl text-lg" : "h-11 w-11 rounded-xl text-[15px]"}`}>{initials(name)}</span>
  );
}

export function HomeView({
  lang, theme, t, businesses, requests, fullName, email,
}: { lang: LangId; t: HomeStrings; theme: "light" | "dark"; businesses: HomeBusiness[]; requests: HomeRequest[]; fullName: string; email: string }) {
  const roleNames: Record<string, string> = t.roleNames;
  const roles: Record<string, string> = t.roles;
  const firstName = fullName.split(/\s+/)[0] || email.split("@")[0] || t.there;
  const has = businesses.length > 0;
  const hero = businesses[businesses.length - 1];   // the newest business
  const rest = businesses.slice(0, -1);

  return (
    <PageShell theme={theme} lang={lang}>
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
          </div>

          {has ? (
            <>
              <section aria-label={t.latest} className="flex flex-wrap items-center gap-x-6 gap-y-5 rounded-[22px] bg-(--k-hero-bg) p-[22px] text-white shadow-[0_6px_20px_rgba(15,42,68,0.18)]">
                <div className="flex min-w-[260px] flex-1 flex-col gap-3.5">
                  <span className="text-xs font-semibold uppercase tracking-[0.6px] text-[#C5D1DD]">{t.latest}</span>
                  <div className="flex items-center gap-3.5">
                    <Logo name={hero.name} size="lg" />
                    <span className="flex min-w-0 flex-1 flex-col gap-1">
                      <span className="truncate text-[22px] font-bold leading-7">{hero.name}</span>
                      <span className="text-sm leading-5 text-[#C5D1DD]">{roles[hero.role] ?? hero.role}</span>
                    </span>
                  </div>
                  <Status t={t} b={hero} onDark />
                </div>
                <PendingLink href={`/b/${hero.id}`} status={t.opening} iconAt="end"
                  icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>}
                  className={`flex min-h-14 w-full items-center justify-center gap-2.5 rounded-2xl bg-[#00A8FF] px-6 text-base font-bold text-[#0B1F33] sm:w-auto ${focus}`}>
                  <span>{hero.phase === "readonly" ? t.openRO : fill(t.openBiz, { name: hero.name })}</span>
                </PendingLink>
              </section>

              {rest.length > 0 && <h2 className="-mb-1.5 mt-1 text-[15px] font-semibold leading-[22px] text-(--k-muted)">{t.others}</h2>}
              <ul className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-3.5">
                {rest.map((b) => (
                  <li key={b.id} className="flex">
                    <PendingLink href={`/b/${b.id}`} status={t.opening} iconAt="end"
                      icon={<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0 text-(--k-muted)"><path d="M9 6l6 6-6 6" /></svg>}
                      className={`flex min-h-[84px] min-w-0 flex-1 flex-col gap-3.5 rounded-[18px] bg-(--k-card) p-[18px] shadow-[0_1px_2px_rgba(15,42,68,0.06)] transition-[transform,box-shadow] duration-200 hover:-translate-y-[3px] hover:shadow-[0_10px_24px_rgba(15,42,68,0.22)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${b.isNew ? "border-2 border-[#00A8FF] p-[17px]" : "border border-(--k-line2)"} ${focus}`}>
                      <span className="flex items-center gap-3">
                        <Logo name={b.name} size="md" />
                        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                          <span className="truncate text-[17px] font-bold">{b.name}</span>
                          <span className="text-[13px] text-(--k-muted)">{roles[b.role] ?? b.role}</span>
                        </span>
                        {b.isNew && <span className="rounded-full bg-(--k-tint) px-2 py-1 text-xs font-semibold text-(--k-link)">{t.newTag}</span>}
                      </span>
                      <Status t={t} b={b} />
                    </PendingLink>
                  </li>
                ))}
                <li className="flex">
                  <PendingLink href="/business/new" status={t.opening} icon={<Plus size={22} />}
                    className={`flex min-h-[84px] min-w-0 flex-1 items-center gap-3 rounded-[18px] border-2 border-dashed border-(--k-field) p-[18px] text-left ${focus}`}>
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="text-base font-bold">{t.create}</span>
                      <span className="text-[13px] text-(--k-muted)">{t.createHint}</span>
                    </span>
                  </PendingLink>
                </li>
              </ul>
            </>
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
    </PageShell>
  );
}
