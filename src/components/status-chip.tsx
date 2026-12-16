import type { AppStatus } from "@/lib/apps";

const TONE: Record<AppStatus, [string, string, string]> = {
  published: ["var(--k-ok-bg)", "var(--k-ok-text)", "#22C55E"],
  preview: ["var(--k-tint)", "var(--k-link)", "#00A8FF"],
  beta: ["var(--k-warn-bg)", "var(--k-warn-text)", "#F59E0B"],
  future: ["var(--k-ro-bg)", "var(--k-ro-text)", "#94A3B8"],
};

// Small pill that says where an app is: Published, Preview, Beta or Future.
export function StatusChip({ status, label }: { status: AppStatus; label: string }) {
  const [bg, fg, dot] = TONE[status];
  return (
    <span style={{ background: bg, color: fg }} className={`inline-flex h-[22px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2 text-[11px] font-semibold ${status === "future" ? "border border-dashed border-(--k-line)" : ""}`}>
      <span aria-hidden="true" style={{ background: dot }} className="h-1.5 w-1.5 rounded-full" />
      <span>{label}</span>
    </span>
  );
}
