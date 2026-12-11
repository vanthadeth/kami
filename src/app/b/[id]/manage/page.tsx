import { PendingLink } from "@/components/pending-link";
import { notFound } from "next/navigation";
import { Spinner } from "@/components/ui";
import { APPS, canOpen } from "@/lib/apps";
import { loadBusiness } from "../context";
import { LAUNCH_STRINGS } from "../launcher-strings";

const focus = "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#00A8FF]";

// The one place for managing the business: Users & roles, Settings and Subscription, as far as this person's role allows.
export default async function ManageBusiness({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await loadBusiness(id);
  const apps = APPS.filter((a) => a.group === "admin" && !a.unbuilt && canOpen(c.access, a.key));
  if (apps.length === 0) notFound();
  const t = LAUNCH_STRINGS[c.lang];
  const box = (p: number) => ({ background: `var(--k-app${p}-bg)`, color: `var(--k-app${p}-fg)` });

  return (
    <main data-theme={c.theme} lang={c.lang} className="flex min-h-dvh flex-col bg-(--k-bg) text-(--k-text)">
      {c.header}
      <div className="mx-auto flex w-full max-w-[960px] flex-1 flex-col gap-5 px-4 pb-12 pt-6 md:px-10">
        <PendingLink href={`/b/${id}`} status={t.opening} icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>} className={`flex min-h-11 w-fit items-center gap-1 rounded-lg text-[15px] font-semibold text-(--k-link) ${focus}`}>
          <span>{t.allApps}</span>
        </PendingLink>
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold leading-8">{t.manage}</h1>
          <p className="text-[15px] text-(--k-muted)">{c.businessName}</p>
        </div>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fill,minmax(200px,1fr))]">
          {apps.map((a) => {
            const [name, desc] = c.lang === "km" ? a.km : a.en;
            return (
              <li key={a.key} className="flex">
                <PendingLink href={`/b/${id}/${a.key}`} status={t.opening}
                  icon={<span aria-hidden="true" style={box(a.palette)} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px]"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d={a.icon} /></svg></span>}
                  pendingIcon={<span aria-hidden="true" style={box(a.palette)} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px]"><Spinner /></span>}
                  className={`kami-card flex min-h-[132px] flex-1 flex-col items-start gap-2.5 rounded-[18px] border border-(--k-line2) bg-(--k-card) p-3.5 text-left ${focus}`}>
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-base font-bold">{name}</span>
                    <span className="text-[13px] leading-[18px] text-(--k-muted)">{desc}</span>
                  </span>
                </PendingLink>
              </li>
            );
          })}
        </ul>
      </div>
    </main>
  );
}
