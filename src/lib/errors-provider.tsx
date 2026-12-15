import { pageStrings } from "@/lib/i18n";
import { ERRORS_EN } from "./errors";
import { ErrorsContext } from "./errors-context";

// Wrap a page that has forms: its client components can then show server errors in the person's language.
export async function ErrorsProvider({ lang, children }: { lang: string; children: React.ReactNode }) {
  const table = await pageStrings("errors", ERRORS_EN, lang);
  return <ErrorsContext lang={lang} table={table}>{children}</ErrorsContext>;
}
