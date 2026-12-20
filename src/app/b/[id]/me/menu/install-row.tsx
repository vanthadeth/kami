"use client";

import { useEffect, useState } from "react";
import { focus } from "@/components/kit/styles";

// Chrome's install prompt event (not in the standard TypeScript types).
type InstallEvent = Event & { prompt: () => Promise<void> };

const isStandalone = () => window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
const isIos = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

// "Install app" row. Android and desktop use the browser prompt; iPhone and iPad show how to add it by hand.
// Nothing shows once the app is installed, or in browsers that cannot install it.
export function InstallRow({ title, sub, iosHint, className }: { title: string; sub: string; iosHint: string; className: string }) {
  const [ev, setEv] = useState<InstallEvent | null>(null);
  const [ios, setIos] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (isStandalone()) return;
    setIos(isIos());
    const onPrompt = (e: Event) => { e.preventDefault(); setEv(e as InstallEvent); };
    const onInstalled = () => { setEv(null); setIos(false); };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => { window.removeEventListener("beforeinstallprompt", onPrompt); window.removeEventListener("appinstalled", onInstalled); };
  }, []);

  if (!ev && !ios) return null;

  const tap = async () => {
    if (ev) {
      const e = ev;
      setEv(null); // the browser allows one prompt per event
      await e.prompt().catch(() => { /* closed without choosing */ });
    } else setOpen((o) => !o);
  };

  return (
    <div className="border-t border-(--k-line2)">
      <button type="button" onClick={tap} aria-expanded={ev ? undefined : open} className={`${className} w-full border-t-0 ${focus}`}>
        <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-(--k-tint) text-(--k-link)">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 4v11 M7 11l5 5 5-5 M5 20h14" /></svg>
        </span>
        <span className="flex min-w-0 flex-1 flex-col"><span className="text-[15px] font-semibold">{title}</span><span className="text-[13px] text-(--k-muted)">{sub}</span></span>
      </button>
      {open && !ev && <p role="note" className="px-4 pb-3 text-[13px] text-(--k-muted)">{iosHint}</p>}
    </div>
  );
}
