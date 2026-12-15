export type CardPadding = "none" | "md" | "lg";

const PAD: Record<CardPadding, string> = { none: "", md: " p-5", lg: " p-6" };

// Class names for a card: rounded white panel with a soft shadow. Works on any element (section, ul, div).
export function cardClass(padding: CardPadding = "md"): string {
  return `rounded-2xl bg-(--k-card) shadow-sm${PAD[padding]}`;
}

type Props = React.HTMLAttributes<HTMLElement> & {
  as?: "div" | "section" | "ul";
  padding?: CardPadding;
};

// A card. Put one topic in it, and never a card inside a card.
export function Card({ as: Tag = "div", padding = "md", className = "", ...rest }: Props) {
  const El: React.ElementType = Tag;
  return <El {...rest} className={`${cardClass(padding)} ${className}`} />;
}
