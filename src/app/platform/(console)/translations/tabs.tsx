import { PendingLink } from "@/components/pending-link";

const focus = "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#00A8FF]";

// Tabs for the Translations section: Languages, Phrases and Suggestions.
export function TranslationTabs({ current }: { current: "languages" | "phrases" | "suggestions" }) {
  const tabs: [string, string, string][] = [["languages", "Languages", "/platform/translations"], ["phrases", "Phrases", "/platform/translations/phrases"], ["suggestions", "Suggestions", "/platform/translations/suggestions"]];
  return (
    <nav aria-label="Translations" className="mt-6 flex gap-1 border-b border-(--k-line2)">
      {tabs.map(([key, label, href]) => (
        <PendingLink key={key} href={href} status="Opening, please wait." iconAt="end" aria-current={current === key ? "page" : undefined}
          className={`-mb-px inline-flex min-h-11 items-center gap-1.5 border-b-[3px] px-4 text-[15px] font-semibold ${current === key ? "border-(--k-btn)" : "border-transparent text-(--k-muted)"} ${focus}`}>
          <span>{label}</span>
        </PendingLink>
      ))}
    </nav>
  );
}
