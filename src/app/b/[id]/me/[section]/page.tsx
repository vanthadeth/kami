import { notFound } from "next/navigation";
import { PendingLink } from "@/components/pending-link";
import { pageStrings } from "@/lib/i18n";
import { loadBusiness } from "../../context";
import { MeShell } from "../me-shell";
import { ME_EN, ME_SHARED, type MeStrings } from "../me-strings";

// The other Me pages (Role, Clock, Leave, Menu) are built one at a time. Until then each shows a short note.
const SECTIONS = ["role", "clock", "leave", "menu"];

export default async function MeSectionPage({ params }: { params: Promise<{ id: string; section: string }> }) {
  const { id, section } = await params;
  if (!SECTIONS.includes(section)) notFound();
  const c = await loadBusiness(id);
  const t: MeStrings = await pageStrings("me", ME_EN, c.lang, ME_SHARED);
  return (
    <main data-theme={c.theme} lang={c.lang} className="flex min-h-dvh flex-col bg-(--k-bg) text-(--k-text)">
      {c.header}
      <MeShell t={t} businessId={id}>
        <div className="mx-auto flex w-full max-w-[640px] flex-col items-center gap-3 py-16 text-center">
          <h1 className="text-2xl font-bold">{t.soonT}</h1>
          <p className="text-[15px] text-(--k-muted)">{t.soonS}</p>
          <PendingLink href={`/b/${id}/me`} status={t.opening} className="flex min-h-12 items-center rounded-[14px] bg-(--k-btn) px-6 text-base font-bold text-(--k-btn-text)">{t.backHome}</PendingLink>
        </div>
      </MeShell>
    </main>
  );
}
