import type { ReactNode } from "react";

// Green circle with the person's initials. "lg" is the menu header, "md" is the button in the top bar.
export const avatarClass = (size: "md" | "lg" = "md") =>
  `flex h-11 w-11 items-center justify-center rounded-full bg-[#22C55E] font-bold text-[#0F2A44] ${size === "lg" ? "shrink-0 text-[15px]" : "text-sm"}`;

export function Avatar({ size = "lg", children }: { size?: "md" | "lg"; children: ReactNode }) {
  return <span aria-hidden="true" className={avatarClass(size)}>{children}</span>;
}
