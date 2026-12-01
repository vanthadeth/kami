import Image from "next/image";
import { AccountMenu } from "./account-menu";
import { HOME_STRINGS, initials } from "./home-strings";
import type { LangId } from "./login/strings";

// Top bar for signed-in pages: logo, and the account menu (light/dark, language, sign out).
export function AppHeader({ lang, theme, fullName, email, center }: { lang: LangId; theme: "light" | "dark"; fullName: string; email: string; center?: React.ReactNode }) {
  const t = HOME_STRINGS[lang];
  const displayName = fullName || email || t.there;
  return (
    <header className="flex h-16 items-center gap-3 border-b border-(--k-line2) bg-(--k-card) px-4 md:px-10">
      <Image src="/icons/icon.svg" alt="KAMI" width={32} height={32} priority />
      {center ?? <span className="flex-1 text-[17px] font-bold tracking-[4px]">KAMI</span>}
      <AccountMenu
        lang={lang} theme={theme} name={displayName} email={email} initials={initials(displayName) || "K"}
        t={{ account: t.account, lightMode: t.lightMode, darkMode: t.darkMode, toLight: t.toLight, toDark: t.toDark, language: t.language, moreLanguages: t.moreLanguages, signOut: t.signOut }}
      />
    </header>
  );
}
