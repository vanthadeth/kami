import Image from "next/image";
import { cookies } from "next/headers";
import { signInWithGoogle } from "./actions";
import { GoogleButton } from "./google-button";
import { SoonButton } from "./soon-button";
import { LoginControls } from "./login-controls";
import { liveLanguages, pageStrings } from "@/lib/i18n";
import { LANG_COOKIE, SIGNIN_EN, SIGNIN_SHARED, THEME_COOKIE, parseLang, parseTheme } from "./strings";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const jar = await cookies();
  const lang = parseLang(jar.get(LANG_COOKIE)?.value);
  const theme = parseTheme(jar.get(THEME_COOKIE)?.value);
  const languages = await liveLanguages();
  const t = await pageStrings("signin", SIGNIN_EN, lang, SIGNIN_SHARED);
  return (
    <main data-theme={theme} lang={lang} className="relative flex min-h-dvh flex-col gap-5 bg-(--k-bg) p-5 text-(--k-text) md:flex-row md:gap-0 md:p-0">
      {/* Buttons sit straight on the page so they stay pinned to the top right at every width. */}
      <div className="absolute right-5 top-[22px] z-20 md:right-8 md:top-6">
        <LoginControls lang={lang} languages={languages} theme={theme} t={t} />
      </div>

      {/* Phone only: small brand bar above the welcome card. */}
      <div className="kami-enter flex h-12 items-center gap-2.5 md:hidden">
        <Image src="/icons/icon.svg" alt="" width={36} height={36} priority />
        <span className="text-lg font-bold tracking-[4px] text-(--k-text)">KAMI</span>
      </div>

      {/* Welcome card. On tablet and desktop it becomes the left half of the screen. */}
      <section
        aria-label="Welcome"
        className="kami-enter relative flex flex-col gap-4 overflow-hidden rounded-3xl bg-[#0F2A44] px-6 py-7 md:min-h-dvh md:w-1/2 md:justify-between md:gap-10 md:rounded-none md:px-14 md:py-12"
      >
        <Image
          src="/icons/icon.svg"
          alt=""
          aria-hidden="true"
          width={480}
          height={480}
          className="pointer-events-none absolute -bottom-14 -right-14 h-[200px] w-[200px] opacity-[0.18] md:-bottom-28 md:-right-28 md:h-[480px] md:w-[480px] md:opacity-[0.12]"
        />
        <div className="relative hidden items-center gap-3.5 md:flex">
          <Image src="/icons/icon.svg" alt="" width={48} height={48} priority />
          <span className="text-[22px] font-bold tracking-[6px] text-white">KAMI</span>
        </div>
        <div className="relative flex flex-col gap-4 md:max-w-[480px] md:gap-5">
          <h1 className="max-w-[260px] text-[28px] font-bold leading-9 text-white md:max-w-none md:text-5xl md:leading-[1.15]">
            {t.headline}
          </h1>
          <p className="flex items-center gap-2 self-start rounded-full bg-[rgba(34,197,94,0.16)] px-3 py-2 text-sm font-semibold text-[#DCFCE7] md:px-4 md:py-2.5 md:text-[15px]">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#4ADE80" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M20 6L9 17l-5-5" />
            </svg>
            {t.trial}
          </p>
        </div>
      </section>

      {/* Sign-in. */}
      <section
        aria-labelledby="signin-title"
        className="kami-enter-delay flex flex-1 flex-col md:items-center md:justify-center md:px-14 md:py-12"
      >
        <div className="mx-auto flex w-full max-w-sm flex-col gap-3 md:max-w-[400px]">
          <div className="mb-1 flex flex-col gap-1">
            <h2 id="signin-title" className="text-xl font-bold leading-7 text-(--k-text) md:text-[26px] md:leading-[34px]">
              {t.title}
            </h2>
            <p className="text-sm leading-5 text-(--k-muted) md:text-[15px] md:leading-[22px]">{t.sub}</p>
          </div>
          {error && (
            <p role="alert" className="kami-fade rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
              {t.error}
            </p>
          )}
          <GoogleButton action={signInWithGoogle} label={t.google} busyLabel={t.googleBusy} status={t.googleStatus} />
          <SoonButton provider="facebook" label={t.facebook} soon={t.soon} />
          <SoonButton provider="telegram" label={t.telegram} soon={t.soon} />
          <p className="pt-1 text-center text-[13px] leading-5 text-(--k-muted)">
            {t.nopw}
          </p>
        </div>
        <p className="mt-auto pt-8 text-center text-xs leading-[18px] text-(--k-muted) md:mt-10">
          {t.agree}
        </p>
      </section>
    </main>
  );
}
