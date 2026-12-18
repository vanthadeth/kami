import { APPS, canOpen } from "@/lib/apps";
import { loadBusiness } from "./context";
import { LauncherView } from "./launcher-view";
import { PageShell } from "@/components/kit/page-shell";

// The app switcher: the shared top bar (logo, business switcher, account menu), then the apps to pick from.
export default async function BusinessHome({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await loadBusiness(id);

  return (
    <PageShell theme={c.theme} lang={c.lang} className="relative">
      {c.header}
      <div className="mx-auto w-full max-w-[920px] flex-1 px-4 pb-6 pt-6 md:px-10 md:pb-12 md:pt-10">
        <LauncherView
          lang={c.lang}
          t={c.t}
          data={{
            businessId: id, userId: c.userId, businessName: c.businessName, roleText: c.roleText, isOwner: c.isOwner,
            phase: c.sub.phase, daysLeft: c.sub.daysLeft, apps: APPS.filter((a) => canOpen(c.access, a.key)), appText: c.appText,
          }}
        />
      </div>
    </PageShell>
  );
}
