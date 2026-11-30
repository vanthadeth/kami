import { FacebookLogo, TelegramLogo } from "./provider-logos";

// Facebook and Telegram sign-in are not built yet. They show up, greyed out, so people
// can see what is coming. Replace with a real button when each one is ready.
const providers = {
  facebook: { Logo: FacebookLogo },
  telegram: { Logo: TelegramLogo },
} as const;

export function SoonButton({ provider, label, soon }: { provider: keyof typeof providers; label: string; soon: string }) {
  const { Logo } = providers[provider];
  return (
    <button
      type="button"
      disabled
      className="flex h-14 w-full items-center gap-3.5 rounded-2xl border border-(--k-line) bg-(--k-card) px-4 text-base font-semibold text-(--k-text) opacity-60"
    >
      <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center"><Logo /></span>
      <span className="flex-1 text-left">{label}</span>
      <span className="rounded-full bg-(--k-line2) px-2 py-1 text-xs font-semibold text-(--k-muted)">{soon}</span>
    </button>
  );
}
