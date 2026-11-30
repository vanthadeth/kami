import { FacebookLogo, TelegramLogo } from "./provider-logos";

// Facebook and Telegram sign-in are not built yet. They show up, greyed out, so people
// can see what is coming. Replace with a real button when each one is ready.
const providers = {
  facebook: { label: "Continue with Facebook", Logo: FacebookLogo },
  telegram: { label: "Continue with Telegram", Logo: TelegramLogo },
} as const;

export function SoonButton({ provider }: { provider: keyof typeof providers }) {
  const { label, Logo } = providers[provider];
  return (
    <button
      type="button"
      disabled
      className="flex h-14 w-full items-center gap-3.5 rounded-2xl border border-[#D9E1E8] bg-white px-4 text-base font-semibold text-[#0B1F33] opacity-60"
    >
      <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center"><Logo /></span>
      <span className="flex-1 text-left">{label}</span>
      <span className="rounded-full bg-[#E3EAF0] px-2 py-1 text-xs font-semibold text-[#4A5D70]">Soon</span>
    </button>
  );
}
