"use client";

import { useState } from "react";
import { ProgressBar, Spinner } from "./ui";

// "Sign out" that locks after one tap and shows a spinner until the sign-in page loads.
export function SignOutButton({ label = "Sign out", className = "", formClassName = "" }: { label?: string; className?: string; formClassName?: string }) {
  const [busy, setBusy] = useState(false);
  return (
    <form action="/auth/signout" method="post" className={formClassName} onSubmit={(e) => { if (busy) e.preventDefault(); else setBusy(true); }}>
      {busy && <ProgressBar />}
      <button type="submit" disabled={busy} aria-busy={busy} className={`inline-flex items-center justify-center gap-2 disabled:cursor-progress ${className}`}>
        {busy && <Spinner />}
        {label}
      </button>
    </form>
  );
}
