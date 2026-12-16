import Image from "next/image";
import { cookies } from "next/headers";
import { GoogleButton } from "@/app/login/google-button";
import { THEME_COOKIE, parseTheme } from "@/app/login/strings";
import { signInToConsole } from "./actions";

// Sign-in for KAMI staff only. Customers use /login. Console pages always stay English.
export default async function ConsoleLogin({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const theme = parseTheme((await cookies()).get(THEME_COOKIE)?.value);
  return (
    <main data-theme={theme} lang="en" className="flex min-h-dvh items-center justify-center bg-(--k-bg) p-5 text-(--k-text)">
      <div className="kami-enter flex w-full max-w-sm flex-col gap-4 rounded-3xl bg-(--k-card) p-6 shadow-[0_1px_2px_rgba(15,42,68,0.08)] md:p-8">
        <div className="flex items-center gap-3">
          <Image src="/icons/icon.svg" alt="" width={40} height={40} priority />
          <div className="flex flex-col leading-tight">
            <span className="text-lg font-bold tracking-[4px]">KAMI</span>
            <span className="text-xs font-semibold uppercase tracking-wider text-(--k-muted)">Platform console</span>
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <h1 className="text-xl font-bold">Staff sign-in</h1>
          <p className="text-sm text-(--k-muted)">For the KAMI team only. You will be asked for a two-factor code next.</p>
        </div>
        {error && (
          <p role="alert" className="kami-fade rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
            Sign-in did not work. Please try again.
          </p>
        )}
        <GoogleButton action={signInToConsole} label="Continue with Google" busyLabel="Opening Google…" status="Opening Google, please wait." />
        <p className="text-center text-xs text-(--k-muted)">
          Not staff? <a href="/login" className="font-semibold underline">Go to the customer sign-in</a>
        </p>
      </div>
    </main>
  );
}
