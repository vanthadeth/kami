import { PendingLink } from "@/components/pending-link";
import { pageStrings } from "@/lib/i18n";
import { fill } from "@/lib/fill";
import { createClient } from "@/lib/supabase/server";
import { loadBusiness } from "../context";
import { ME_EN, ME_SHARED, type MeStrings } from "./me-strings";

// The Me app: each person's own page in a business. Everyone who is an active member can open it.
// This first version is the frame only: the sections show what is coming.

const SECTIONS = ["home", "attendance", "leave", "jd", "kpis", "letters", "payslips"] as const;
type Section = (typeof SECTIONS)[number];

const ICONS: Record<Section, string> = {
  home: "M3 11l9-7 9 7 M5 10v10h14V10 M10 20v-6h4v6",
  attendance: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 7v5l3 2",
  leave: "M4 5h16v15H4z M4 9h16 M8 3v4 M16 3v4 M9 14l2 2 4-4",
  jd: "M7 3h7l5 5v13H7z M14 3v5h5 M10 13h6 M10 17h6",
  kpis: "M4 20V12 M10 20V6 M16 20v-9 M22 20H2",
  letters: "M3 6h18v12H3z M3 7l9 6 9-6",
  payslips: "M3 6h18v12H3z M3 10h18 M7 15h4",
};

// Phones show five sections in the bottom bar; My JD and Letters open from Home.
const PHONE_TABS: Section[] = ["home", "attendance", "leave", "kpis", "payslips"];

function Icon({ d, size = 20 }: { d: string; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
}

const focus = "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#00A8FF]";

export default async function MePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ tab?: string }> }) {
  const { id } = await params;
  const sp = await searchParams;
  const c = await loadBusiness(id);
  const t: MeStrings = await pageStrings("me", ME_EN, c.lang, ME_SHARED);
  const tab: Section = (SECTIONS as readonly string[]).includes(sp.tab ?? "") ? (sp.tab as Section) : "home";

  const supabase = await createClient();
  const { data: me } = await supabase.from("business_members").select("position, department").eq("business_id", id).eq("user_id", c.userId).maybeSingle();
  const job = [me?.position, me?.department].filter(Boolean).join(" · ") || t.noPosition;

  const label: Record<Section, string> = { home: t.home, attendance: t.attendance, leave: t.leave, jd: t.jd, kpis: t.kpis, letters: t.letters, payslips: t.payslips };
  const short: Record<Section, string> = { ...label, attendance: t.attendanceShort, kpis: t.kpisShort, payslips: t.payslipsShort };
  const desc: Record<Section, string> = { home: "", attendance: t.attendanceDesc, leave: t.leaveDesc, jd: t.jdDesc, kpis: t.kpisDesc, letters: t.lettersDesc, payslips: t.payslipsDesc };
  const href = (s: Section) => (s === "home" ? `/b/${id}/me` : `/b/${id}/me?tab=${s}`);
  const initial = (c.firstName[0] ?? "?").toUpperCase();
  const phoneOn = (s: Section) => s === tab || (s === "home" && (tab === "jd" || tab === "letters"));

  return (
    <main data-theme={c.theme} lang={c.lang} className="flex min-h-dvh flex-col bg-(--k-bg) text-(--k-text)">
      {c.header}
      <div className="flex flex-1">
        {/* Wide screens: the sections down the left side. */}
        <nav aria-label={t.menu} className="hidden w-[248px] shrink-0 flex-col gap-1 border-r border-(--k-line) bg-(--k-card) px-4 py-6 md:flex">
          <div className="flex items-center gap-3 px-2 pb-5">
            <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-(--k-tint) text-lg font-bold text-(--k-link)">{initial}</span>
            <span className="flex min-w-0 flex-col">
              <span className="truncate text-base font-bold">{c.fullName || c.firstName}</span>
              <span className="truncate text-[13px] text-(--k-muted)">{job}</span>
            </span>
          </div>
          {SECTIONS.map((s) => (
            <PendingLink key={s} href={href(s)} status={t.opening} aria-current={s === tab ? "page" : undefined} icon={<Icon d={ICONS[s]} />}
              className={`flex min-h-[46px] items-center gap-3 rounded-xl px-3 text-[15px] font-semibold ${focus} ${s === tab ? "bg-(--k-tint) text-(--k-link)" : "hover:bg-(--k-hover)"}`}>
              <span>{label[s]}</span>
            </PendingLink>
          ))}
        </nav>

        <div className="mx-auto flex w-full min-w-0 max-w-[920px] flex-1 flex-col gap-5 px-4 pb-28 pt-6 md:px-10 md:pb-16 md:pt-8">
          <PendingLink href={`/b/${id}`} status={t.opening} icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>}
            className={`flex min-h-11 w-fit items-center gap-1 rounded-lg text-[15px] font-semibold text-(--k-link) ${focus}`}>
            <span>{t.allApps}</span>
          </PendingLink>

          {tab === "home" ? (
            <>
              <div className="flex flex-col gap-1">
                <h1 className="text-2xl font-bold leading-8 md:text-[30px] md:leading-9">{fill(t.hello, { name: c.firstName })}</h1>
                <p className="text-[15px] text-(--k-muted)">{job} · {c.businessName}</p>
              </div>
              <section className="flex flex-col gap-1.5 rounded-[18px] border border-(--k-line2) bg-(--k-card) p-[18px]">
                <span className="text-[13px] font-semibold text-(--k-muted)">{t.today}</span>
                <span className="text-base font-semibold">{t.checkSoon}</span>
              </section>
              <ul className="grid grid-cols-2 gap-2.5 md:grid-cols-3 md:gap-3.5">
                {SECTIONS.filter((s) => s !== "home").map((s) => (
                  <li key={s} className="flex">
                    <PendingLink href={href(s)} status={t.opening} icon={<span aria-hidden="true" className="flex h-11 w-11 items-center justify-center rounded-[14px] bg-(--k-tint) text-(--k-link)"><Icon d={ICONS[s]} size={22} /></span>}
                      className={`kami-card flex min-h-[112px] flex-1 flex-col items-start gap-2 rounded-2xl border border-(--k-line2) bg-(--k-card) p-3.5 text-left hover:bg-(--k-hover) ${focus}`}>
                      <span className="flex flex-col gap-0.5">
                        <span className="text-[15px] font-bold">{s === "jd" ? t.jdLong : label[s]}</span>
                        <span className="text-[13px] text-(--k-muted)">{t.soon}</span>
                      </span>
                    </PendingLink>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <>
              <h1 className="text-2xl font-bold leading-8 md:text-[30px] md:leading-9">{tab === "jd" ? t.jdLong : label[tab]}</h1>
              <div className="flex flex-col items-center gap-2 rounded-[18px] border border-dashed border-(--k-field) px-4 py-16 text-center">
                <span aria-hidden="true" className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-(--k-tint) text-(--k-link)"><Icon d={ICONS[tab]} size={24} /></span>
                <span className="text-base font-bold">{desc[tab]}</span>
                <span className="text-sm text-(--k-muted)">{t.notBuilt} {t.soon}.</span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Phones: five sections in a bar at the bottom. */}
      <nav aria-label={t.menu} className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-(--k-line) bg-(--k-card) px-1 pb-[max(10px,env(safe-area-inset-bottom))] pt-1 md:hidden">
        {PHONE_TABS.map((s) => (
          <PendingLink key={s} href={href(s)} status={t.opening} aria-current={phoneOn(s) ? "page" : undefined} icon={<Icon d={ICONS[s]} size={22} />}
            className={`flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-lg text-xs font-semibold ${focus} ${phoneOn(s) ? "text-(--k-link)" : "text-(--k-muted)"}`}>
            <span>{short[s]}</span>
          </PendingLink>
        ))}
      </nav>
    </main>
  );
}
