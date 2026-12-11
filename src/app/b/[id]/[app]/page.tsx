import { PendingLink } from "@/components/pending-link";
import { notFound } from "next/navigation";
import { APPS, canOpen } from "@/lib/apps";
import { loadBusiness } from "../context";
import { LAUNCH_STRINGS } from "../launcher-strings";

// Placeholder for an app. Each app gets its own page here once it is built.
export default async function AppPlaceholder({ params }: { params: Promise<{ id: string; app: string }> }) {
  const { id, app } = await params;
  const c = await loadBusiness(id);
  const def = APPS.find((a) => a.key === app);
  if (!def || !canOpen(c.access, def.key)) notFound();   // unknown app, or this person has no access to it
  const t = LAUNCH_STRINGS[c.lang];
  const [name, desc] = c.lang === "km" ? def.km : def.en;
  const viewOnly = c.sub.phase === "readonly" || c.sub.phase === "paused";

  return (
    <main data-theme={c.theme} lang={c.lang} className="flex min-h-dvh flex-col bg-(--k-bg) text-(--k-text)">
      {c.header}
      <div className="mx-auto flex w-full max-w-[960px] flex-1 flex-col gap-5 px-4 pb-12 pt-6 md:px-10">
        <PendingLink href={def.group === "admin" ? `/b/${id}/manage` : `/b/${id}`} status={t.opening} icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>} className="flex min-h-11 w-fit items-center gap-1 rounded-lg text-[15px] font-semibold text-(--k-link) focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#00A8FF]">
          <span>{def.group === "admin" ? t.manage : t.allApps}</span>
        </PendingLink>
        <div className="flex flex-wrap items-center gap-3">
          <span aria-hidden="true" style={{ background: `var(--k-app${def.palette}-bg)`, color: `var(--k-app${def.palette}-fg)` }} className="flex h-12 w-12 items-center justify-center rounded-[14px]">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d={def.icon} /></svg>
          </span>
          <h1 className="text-2xl font-bold leading-8">{name}</h1>
          {viewOnly && <span className="rounded-full bg-(--k-ro-bg) px-2 py-0.5 text-xs font-semibold text-(--k-ro-text)">{t.viewOnly}</span>}
        </div>
        <div className="flex flex-col items-center gap-1.5 rounded-[18px] border border-dashed border-(--k-field) px-4 py-16 text-center">
          <span className="text-base font-bold">{desc}</span>
          <span className="text-sm text-(--k-muted)">{t.placeholder} {t.soon}.</span>
        </div>
      </div>
    </main>
  );
}
