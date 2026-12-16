import { EmptyState } from "@/components/kit/empty-state";
import { notFound } from "next/navigation";
import { APPS, appLabel, canOpen } from "@/lib/apps";
import { loadBusiness } from "../context";
import { PageShell } from "@/components/kit/page-shell";
import { BackLink } from "@/components/kit/back-link";
import { StatusChip } from "@/components/status-chip";

// Placeholder for an app. Each app gets its own page here once it is built.
export default async function AppPlaceholder({ params }: { params: Promise<{ id: string; app: string }> }) {
  const { id, app } = await params;
  const c = await loadBusiness(id);
  const def = APPS.find((a) => a.key === app);
  if (!def || !canOpen(c.access, def.key)) notFound();   // unknown app, or this person has no access to it
  const t = c.t;
  const [name, desc] = appLabel(def, c.appText);
  const viewOnly = c.sub.phase === "readonly" || c.sub.phase === "paused";

  return (
    <PageShell theme={c.theme} lang={c.lang}>
      {c.header}
      <div className="mx-auto flex w-full max-w-[960px] flex-1 flex-col gap-5 px-4 pb-12 pt-6 md:px-10">
        <BackLink href={def.group === "admin" ? `/b/${id}/manage` : `/b/${id}`} label={def.group === "admin" ? t.manage : t.allApps} status={t.opening} />
        <div className="flex flex-wrap items-center gap-3">
          <span aria-hidden="true" style={{ background: `var(--k-app${def.palette}-bg)`, color: `var(--k-app${def.palette}-fg)` }} className="flex h-12 w-12 items-center justify-center rounded-[14px]">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d={def.icon} /></svg>
          </span>
          <h1 className="text-2xl font-bold leading-8">{name}</h1>
          <StatusChip status={def.status} label={t.st[def.status]} />
          {viewOnly && <span className="rounded-full bg-(--k-ro-bg) px-2 py-0.5 text-xs font-semibold text-(--k-ro-text)">{t.viewOnly}</span>}
        </div>
        {(def.status === "preview" || def.status === "beta") && <p className="rounded-xl bg-(--k-tint) px-3.5 py-2.5 text-sm leading-5">{t.st[def.status]}: {t.stHelp[def.status]}</p>}
        <EmptyState size="lg" title={desc}>{t.placeholder} {t.soon}.</EmptyState>
      </div>
    </PageShell>
  );
}
