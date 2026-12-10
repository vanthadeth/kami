"use client";

import { useEffect, useRef, type RefObject } from "react";

// For dropdowns and menus: while `open`, a press outside `ref` closes it, and the tap or click
// that press belongs to is swallowed, so it never reaches the button or link underneath.
// (Tap outside to close; tap again to use whatever is there.)
export function useOutsideDismiss(open: boolean, ref: RefObject<HTMLElement | null>, close: () => void) {
  const closeRef = useRef(close);
  closeRef.current = close;

  useEffect(() => {
    if (!open) return;
    let stop: (() => void) | undefined;

    function onDown(e: PointerEvent) {
      if (ref.current?.contains(e.target as Node)) return;
      closeRef.current();
      stop?.();

      // Registered on `window` in the capture phase so it runs before every other click handler.
      const swallow = (ev: MouseEvent) => { ev.preventDefault(); ev.stopImmediatePropagation(); stop?.(); };
      const timer = setTimeout(() => stop?.(), 1500);   // a press that never becomes a click (scroll, drag)
      const cancel = () => stop?.();
      window.addEventListener("click", swallow, true);
      window.addEventListener("pointercancel", cancel, true);
      stop = () => {
        clearTimeout(timer);
        window.removeEventListener("click", swallow, true);
        window.removeEventListener("pointercancel", cancel, true);
        stop = undefined;
      };
    }

    document.addEventListener("pointerdown", onDown, true);
    return () => document.removeEventListener("pointerdown", onDown, true);
  }, [open, ref]);
}
