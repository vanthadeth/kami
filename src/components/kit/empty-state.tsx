import type { ReactNode } from "react";

// Dashed box shown when a list has nothing yet. "sm" is one line, "lg" fills a page with a title and a hint.
export function EmptyState({ size = "sm", title, children }: { size?: "sm" | "lg"; title?: ReactNode; children?: ReactNode }) {
  const box = "rounded-[18px] border border-dashed border-(--k-field) px-4 text-center";
  if (size === "lg") {
    return (
      <div className={`flex flex-col items-center gap-1.5 py-16 ${box}`}>
        {title && <span className="text-base font-bold">{title}</span>}
        {children && <span className="text-sm text-(--k-muted)">{children}</span>}
      </div>
    );
  }
  return <div className={`py-6 text-sm text-(--k-muted) ${box}`}>{children}</div>;
}
