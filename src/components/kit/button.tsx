import { focus } from "./styles";
import { Spinner } from "../ui";

export type ButtonTone = "primary" | "secondary";

// Class names for a standard button (48px tall). Use it on a <button>, or on a link that looks like one.
export function buttonClass(tone: ButtonTone = "primary"): string {
  const base = `flex h-12 items-center justify-center gap-2 rounded-xl px-5 text-base font-semibold disabled:opacity-60 ${focus}`;
  return tone === "primary"
    ? `${base} bg-(--k-btn) text-(--k-btn-text)`
    : `${base} border border-(--k-line) text-(--k-text)`;
}

type Props = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "className"> & {
  tone?: ButtonTone;
  /** Shows a spinner and tells screen readers the button is working. Pair it with `disabled` to lock it. */
  busy?: boolean;
  /** Extra layout classes, such as `flex-1` or `w-full`. */
  className?: string;
};

// The standard button. Tap once and it can lock and show a spinner while it works.
export function Button({ tone = "primary", busy = false, className = "", type = "button", children, ...rest }: Props) {
  return (
    <button {...rest} type={type} aria-busy={busy || undefined} className={`${buttonClass(tone)} ${className}`}>
      {busy && <Spinner />}
      {children}
    </button>
  );
}
