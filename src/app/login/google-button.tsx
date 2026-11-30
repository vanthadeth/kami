"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { LiveStatus, ProgressBar, Spinner } from "@/components/ui";
import { GoogleLogo } from "./provider-logos";

// "Continue with Google". While the server prepares the Google address and the browser
// travels there, the button shows a spinner and cannot be pressed twice.
function Inner({ started }: { started: boolean }) {
  const { pending } = useFormStatus();
  const busy = pending || started;
  return (
    <>
      {busy && <ProgressBar />}
      <LiveStatus>{busy ? "Opening Google, please wait." : ""}</LiveStatus>
      <button
        type="submit"
        disabled={busy}
        aria-busy={busy}
        className="flex h-14 w-full items-center gap-3.5 rounded-2xl border-2 border-[#00A8FF] bg-white px-[15px] shadow-[0_1px_2px_rgba(15,42,68,0.06)] text-base font-semibold text-[#0B1F33] enabled:hover:bg-[#F4F7FA] disabled:cursor-wait disabled:bg-[#F4F7FA] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#00A8FF]"
      >
        <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center">
          {busy ? <Spinner className="text-[#00A8FF]" /> : <GoogleLogo />}
        </span>
        <span className="flex-1 text-left">{busy ? "Opening Google…" : "Continue with Google"}</span>
      </button>
    </>
  );
}

export function GoogleButton({ action }: { action: () => Promise<void> }) {
  // Stays true after the click: the page is about to be replaced, so there is nothing to reset.
  const [started, setStarted] = useState(false);
  return (
    <form action={action} onSubmit={() => setStarted(true)} className="w-full">
      <Inner started={started} />
    </form>
  );
}
