import { APPS, canOpen } from "@/lib/apps";
import { loadBusiness } from "./context";
import { LauncherView } from "./launcher-view";

// The business home: the apps this person's role can open.
export default async function BusinessHome({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await loadBusiness(id);
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone: "Asia/Phnom_Penh" }).format(new Date()));

  return (
    <main data-theme={c.theme} lang={c.lang} className="flex min-h-dvh flex-col bg-(--k-bg) text-(--k-text)">
      {c.header}
      <div className="mx-auto w-full max-w-[960px] flex-1 px-4 pb-12 pt-6 md:px-10">
        <LauncherView
          lang={c.lang}
          data={{
            businessId: id, greetingIndex: hour < 12 ? 0 : hour < 18 ? 1 : 2, firstName: c.firstName,
            roleText: c.roleText, isOwner: c.isOwner, phase: c.sub.phase, daysLeft: c.sub.daysLeft, apps: APPS.filter((a) => canOpen(c.access, a.key)),
          }}
        />
      </div>
    </main>
  );
}
