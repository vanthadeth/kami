import { AccountMenuFor } from "../../app-header";
import { APPS, canOpen } from "@/lib/apps";
import { loadBusiness } from "./context";
import { LauncherView } from "./launcher-view";

// The app switcher: a full page with no top bar. The only things to do here are pick an app,
// choose another business, or sign out.
export default async function BusinessHome({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await loadBusiness(id);

  return (
    <main data-theme={c.theme} lang={c.lang} className="relative flex min-h-dvh flex-col bg-(--k-bg) text-(--k-text)">
      <div className="absolute right-4 top-4 z-20 md:right-10 md:top-6">
        <AccountMenuFor lang={c.lang} theme={c.theme} fullName={c.fullName} email={c.email} />
      </div>
      <div className="mx-auto w-full max-w-[920px] flex-1 px-4 pb-6 pt-7 md:px-10 md:pb-12 md:pt-14">
        <LauncherView
          lang={c.lang}
          data={{
            businessId: id, userId: c.userId, businessName: c.businessName, roleText: c.roleText, isOwner: c.isOwner,
            phase: c.sub.phase, daysLeft: c.sub.daysLeft, apps: APPS.filter((a) => canOpen(c.access, a.key)),
          }}
        />
      </div>
    </main>
  );
}
