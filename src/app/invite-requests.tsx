"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ProgressBar } from "@/components/ui";
import { Button } from "@/components/kit/button";
import { acceptInviteLink, acceptKamiIdInvite, declineKamiIdInvite } from "./invite-actions";

export type RequestLabels = { accept: string; decline: string; failed: string };

// Accept / decline buttons for one invitation. `token` is for an invite link, `id` for a KAMI ID request.
export function InviteButtons({ id, token, labels, canDecline = true }: { id?: string; token?: string; labels: RequestLabels; canDecline?: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [err, setErr] = useState("");
  const [which, setWhich] = useState<"accept" | "decline">("accept");
  // After accepting we move to the business; stay locked until that page is on screen.
  const [leaving, setLeaving] = useState(false);
  const busy = pending || leaving;
  const go = (kind: "accept" | "decline", fn: () => Promise<{ businessId: string } | { ok: true } | { error: string }>) => {
    setErr(""); setWhich(kind);
    start(async () => {
      const r = await fn();
      if ("businessId" in r) { setLeaving(true); router.push(`/b/${r.businessId}`); }
      else if ("error" in r) setErr(r.error === "Something went wrong. Try again." ? labels.failed : r.error);
      else router.refresh();
    });
  };
  return (
    <div className="flex flex-col gap-2">
      {busy && <ProgressBar />}
      <div className="flex flex-wrap gap-3">
        <Button disabled={busy} busy={busy && which === "accept"} className="flex-1"
          onClick={() => go("accept", () => (token ? acceptInviteLink(token) : acceptKamiIdInvite(id!)))}>{labels.accept}</Button>
        {canDecline && id && (
          <Button tone="secondary" disabled={busy} busy={busy && which === "decline"} onClick={() => go("decline", () => declineKamiIdInvite(id))}>{labels.decline}</Button>
        )}
      </div>
      {err && <p role="alert" className="rounded-lg bg-(--k-warn-bg) px-3 py-2 text-sm font-semibold text-(--k-warn-text)">{err}</p>}
    </div>
  );
}
