"use client";

import { useEffect, useRef, useState } from "react";
import { useOutsideDismiss } from "../use-outside-dismiss";

// State for a dropdown menu: `open`, and the ref for the box that holds the button and the panel.
// A tap outside or the Escape key closes it.
export function useMenu() {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  useOutsideDismiss(open, wrap, () => setOpen(false));
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);
  return { open, setOpen, wrap };
}

type PanelProps = {
  /** Which edge of the button the panel lines up with. */
  align: "left" | "right";
  label: string;
  /** Position and width, such as "top-[52px] z-30 w-64". */
  className: string;
  children: React.ReactNode;
};

// The panel a menu opens. Put it inside a `relative` box next to the button.
export function MenuPanel({ align, label, className, children }: PanelProps) {
  const side = align === "left" ? "origin-top-left left-0" : "origin-top-right right-0";
  return (
    <div role="group" aria-label={label}
      className={`kami-drop ${side} absolute flex flex-col gap-0.5 rounded-[14px] border border-(--k-line) bg-(--k-card) p-1.5 shadow-[0_8px_24px_rgba(15,42,68,0.16)] ${className}`}>
      {children}
    </div>
  );
}
