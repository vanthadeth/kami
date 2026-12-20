"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
import { LiveStatus, Spinner } from "./ui";

type Props = Omit<React.ComponentProps<typeof Link>, "children"> & {
  children: React.ReactNode;
  /** Icon inside the link. While the next page loads it turns into a spinner. */
  icon?: React.ReactNode;
  iconAt?: "start" | "end";
  /** What to show instead of the icon while loading. Defaults to a plain spinner. */
  pendingIcon?: React.ReactNode;
  /** Read out by screen readers while the next page loads, e.g. "Opening, please wait." */
  status: string;
};

const PendingContext = createContext(false);

/** Put around an icon that is inside a PendingLink's children. While the link loads, the icon is replaced by a spinner of the same size. */
export function PendingIcon({ children }: { children: React.ReactNode }) {
  const pending = useContext(PendingContext);
  if (!pending) return <>{children}</>;
  return <span className="kami-spinner-swap">{children}<Spinner /></span>;
}

// A link that locks itself after one click: it shows a spinner, ignores more clicks,
// and the top progress bar runs until the next page is on screen.
export function PendingLink({ children, icon, iconAt = "start", pendingIcon, status, onClick, className = "", ...rest }: Props) {
  const pathname = usePathname();
  const [pending, setPending] = useState(false);

  // Unlock when the page changes (also when you come back with the browser's Back button).
  useEffect(() => setPending(false), [pathname]);
  // Safety net: never stay locked forever if the network drops.
  useEffect(() => {
    if (!pending) return;
    const id = setTimeout(() => setPending(false), 20000);
    return () => clearTimeout(id);
  }, [pending]);

  function handleClick(e: React.MouseEvent<HTMLAnchorElement>) {
    if (pending) { e.preventDefault(); return; }
    onClick?.(e);
    // Ctrl/Cmd-click opens a new tab: this page stays as it is.
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    // Already on that page: nothing will load, so don't lock.
    const to = new URL(e.currentTarget.href, location.href);
    if (to.pathname === location.pathname && to.search === location.search) return;
    setPending(true);
  }

  // With an icon, the spinner takes the icon's place and size. Without one, the spinner overlays the link (see globals.css).
  const shown = pending
    ? (pendingIcon ?? (icon ? <span className="kami-spinner-swap">{icon}<Spinner /></span> : <Spinner />))
    : icon;
  return (
    <Link
      {...rest}
      onClick={handleClick}
      aria-disabled={pending || undefined}
      aria-busy={pending || undefined}
      data-pending={pending || undefined}
      className={`${className} ${pending ? "kami-pending" : ""}`}
    >
      <PendingContext.Provider value={pending}>
        {iconAt === "start" && shown}
        {children}
        {iconAt === "end" && shown}
      </PendingContext.Provider>
      {pending && <LiveStatus>{status}</LiveStatus>}
    </Link>
  );
}
