"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { acceptInviteLink, acceptKamiIdInvite, declineKamiIdInvite } from "./invite-actions";

const focus = "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#00A8FF]";
const btn = `flex h-12 items-center justify-center rounded-xl px-5 text-base font-semibold disabled:opacity-60 ${focus}`;

export type RequestLabels = { accept: string; decline: string; failed: string };

// Accept / decline buttons for one invitation. `token` is for an invite link, `id` for a KAMI ID request.
export function InviteButtons({ id, token, labels, canDecline = true }: { id?: string; token?: string; labels: RequestLabels; canDecline?: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [err, setErr] = useState("");
  const go = (fn: () => Promise<{ businessId: string } | { ok: true } | { error: string }>) => {
    setErr("");
    start(async () => {
      const r = await fn();
      if ("businessId" in r) router.push(`/b/${r.businessId}`);
      else if ("error" in r) setErr(r.error === "Something went wrong. Try again." ? labels.failed : r.error);
      else router.refresh();
    });
  };
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-3">
        <button type="button" disabled={pending} className={`${btn} flex-1 bg-(--k-btn) text-(--k-btn-text)`}
          onClick={() => go(() => (token ? acceptInviteLink(token) : acceptKamiIdInvite(id!)))}>{labels.accept}</button>
        {canDecline && id && (
          <button type="button" disabled={pending} className={`${btn} border border-(--k-line) text-(--k-text)`} onClick={() => go(() => declineKamiIdInvite(id))}>{labels.decline}</button>
        )}
      </div>
      {err && <p role="alert" className="rounded-lg bg-(--k-warn-bg) px-3 py-2 text-sm font-semibold text-(--k-warn-text)">{err}</p>}
    </div>
  );
}
