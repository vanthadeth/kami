import { cookies } from "next/headers";
import { THEME_COOKIE, parseTheme } from "@/app/login/strings";
import { ConsoleNav } from "./console-nav";

// Every console page sits on the same themed background (light or dark, same cookie as the app).
export default async function ConsoleLayout({ children }: { children: React.ReactNode }) {
  const theme = parseTheme((await cookies()).get(THEME_COOKIE)?.value);
  return (
    <div data-theme={theme} className="min-h-dvh bg-(--k-bg) text-(--k-text) lg:flex">
      <ConsoleNav theme={theme} />
      <div className="min-w-0 lg:flex-1">{children}</div>
    </div>
  );
}
