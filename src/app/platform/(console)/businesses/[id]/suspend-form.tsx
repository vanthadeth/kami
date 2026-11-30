"use client";

import { useActionState } from "react";
import { setSuspended } from "./actions";
import { LiveStatus, ProgressBar, Spinner } from "@/components/ui";

export function SuspendForm({ id, suspended }: { id: string; suspended: boolean }) {
  const [state, action, pending] = useActionState(setSuspended, { error: null, done: false });
  return (
    <form action={action} className="mt-4 flex flex-col gap-3">
      {pending && <ProgressBar />}
      <LiveStatus>{pending ? "Saving." : state.done ? "Saved." : state.error ?? ""}</LiveStatus>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="suspend" value={suspended ? "false" : "true"} />
      <label htmlFor="reason" className="text-sm font-semibold">
        Reason (saved in the platform log)
      </label>
      <textarea id="reason" name="reason" required minLength={3} rows={2} disabled={pending}
        className="rounded-xl border border-[#B8C6D3] bg-white p-3 text-base" />
      {state.error && <p role="alert" className="kami-shake text-sm text-red-700">{state.error}</p>}
      {state.done && <p className="kami-fade text-sm text-green-700">Saved.</p>}
      <button type="submit" disabled={pending}
        className={`flex h-12 items-center justify-center gap-2 rounded-xl text-base font-semibold text-white disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00A8FF] ${suspended ? "bg-[#0F2A44]" : "bg-red-700"}`}>
        {pending ? (<><Spinner /> Saving…</>) : suspended ? "Reactivate business" : "Suspend business"}
      </button>
    </form>
  );
}
