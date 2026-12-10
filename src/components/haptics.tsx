"use client";

import { useEffect } from "react";

// A tiny buzz when you tap a button, link, dropdown option or switch, so taps feel physical.
// Uses the phone's vibration (Android Chrome and most Android browsers). iPhones and iPads
// don't allow websites to vibrate, so there it does nothing. Skipped for people who ask
// for reduced motion, and for anything disabled or already loading.
export function Haptics() {
  useEffect(() => {
    if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    function onClick(e: MouseEvent) {
      if (calm.matches) return;
      const el = (e.target as Element | null)?.closest?.("button, a[href], [role='option'], [role='switch'], summary");
      if (!el) return;
      if ((el as HTMLButtonElement).disabled || el.getAttribute("aria-disabled") === "true") return;
      try { navigator.vibrate(10); } catch { /* some browsers throw if blocked; ignore */ }
    }
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  return null;
}
