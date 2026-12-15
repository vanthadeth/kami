import Image from "next/image";
import { APPS, canOpen } from "@/lib/apps";
import { loadBusiness } from "./context";
import { LauncherView } from "./launcher-view";
import { PageShell } from "@/components/kit/page-shell";

// The app switcher: a full page with no top bar. The only things to do here are pick an app,
// choose another business, or sign out.
export default async function BusinessHome({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await loadBusiness(id);

  return (
    <PageShell theme={c.theme} lang={c.lang} className="relative">
      <div className="mx-auto w-full max-w-[920px] flex-1 px-4 pb-6 pt-7 md:px-10 md:pb-12 md:pt-14">
        <Image src="/icons/icon.svg" alt="KAMI" width={40} height={40} priority className="mb-5 md:mb-7" />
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
