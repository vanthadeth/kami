"use client";

import { useActionState } from "react";
import { createBusiness } from "./actions";
import { LiveStatus, ProgressBar, Spinner } from "@/components/ui";

export function CreateBusinessForm() {
  const [state, action, pending] = useActionState(createBusiness, { error: null as string | null });
  return (
    <form action={action} className="flex w-full flex-col gap-3 text-left">
      {pending && <ProgressBar />}
      <LiveStatus>{pending ? "Creating your business." : state.error ?? ""}</LiveStatus>
      <label htmlFor="name" className="text-sm font-semibold">Business name</label>
      <input
        id="name" name="name" required maxLength={120} autoComplete="organization" disabled={pending}
        className="h-12 rounded-xl border border-[#B8C6D3] bg-white px-3 text-base"
      />
      {state.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
      <button type="submit" disabled={pending}
        className="flex h-12 items-center justify-center gap-2 rounded-xl bg-[#0F2A44] text-base font-semibold text-white disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00A8FF]">
        {pending ? (<><Spinner /> Creating…</>) : "Create business"}
      </button>
    </form>
  );
}
