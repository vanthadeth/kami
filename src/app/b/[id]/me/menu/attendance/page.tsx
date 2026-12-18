import { pageStrings } from "@/lib/i18n";
import { loadBusiness } from "../../../context";
import { MeShell } from "../../me-shell";
import { ME_EN, ME_SHARED, type MeStrings } from "../../me-strings";
import { AttendanceView } from "./attendance-view";

// Attendance history: a month calendar and the details of the day you tap. Sample days for now; nothing is saved.
export default async function MeAttendancePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await loadBusiness(id);
  const t: MeStrings = await pageStrings("me", ME_EN, c.lang, ME_SHARED);
  return (
    <main data-theme={c.theme} lang={c.lang} className="flex min-h-dvh flex-col bg-(--k-bg) text-(--k-text)">
      {c.header}
      <MeShell t={t} businessId={id}>
        <AttendanceView t={t} lang={c.lang} businessId={id} />
      </MeShell>
    </main>
  );
}
