export type ChipTone = "neutral" | "info" | "ok" | "warn" | "grace" | "readonly" | "solid" | "outline";
export type ChipSize = "md" | "sm";

const TONE: Record<ChipTone, string> = {
  neutral: "bg-(--k-line2) text-(--k-muted)",
  info: "bg-(--k-tint) text-(--k-link)",
  ok: "bg-(--k-ok-bg) text-(--k-ok-text)",
  warn: "bg-(--k-warn-bg) text-(--k-warn-text)",
  grace: "bg-(--k-grace-bg) text-(--k-grace-text)",
  readonly: "bg-(--k-ro-bg) text-(--k-ro-text)",
  solid: "bg-(--k-btn) text-(--k-btn-text)",
  outline: "border border-(--k-line) text-(--k-text)",
};
const SIZE: Record<ChipSize, string> = { md: "h-6 px-2.5", sm: "h-[22px] px-2" };

// Class names for a small status tag. The tone always matches the meaning, and the text says it too.
export function chipClass(tone: ChipTone = "neutral", size: ChipSize = "md"): string {
  return `inline-flex ${SIZE[size]} items-center rounded-full text-xs font-semibold ${TONE[tone]}`;
}

type Props = React.HTMLAttributes<HTMLSpanElement> & { tone?: ChipTone; size?: ChipSize };

export function Chip({ tone = "neutral", size = "md", className = "", ...rest }: Props) {
  return <span {...rest} className={`${chipClass(tone, size)} ${className}`} />;
}
