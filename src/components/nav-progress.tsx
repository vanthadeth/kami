"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ProgressBar } from "./ui";

// One thin bar at the top of every screen. It starts the moment you tap a link to another
// page inside KAMI and stops when that page is on screen.
export function NavProgress() {
  const pathname = usePathname();
  const search = useSearchParams();
  const [on, setOn] = useState(false);

  useEffect(() => setOn(false), [pathname, search]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.hasAttribute("download") || a.getAttribute("aria-disabled") === "true") return;
      const to = new URL(a.href, location.href);
      if (to.origin !== location.origin) return;
      if (to.pathname === location.pathname && to.search === location.search) return; // same page or just a #jump
      setOn(true);
    }
    // Capture phase: runs before the link's own handler, so the bar shows straight away.
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  // Safety net: hide after 20 seconds even if the page never arrived.
  useEffect(() => {
    if (!on) return;
    const id = setTimeout(() => setOn(false), 20000);
    return () => clearTimeout(id);
  }, [on]);

  return on ? <ProgressBar /> : null;
}
