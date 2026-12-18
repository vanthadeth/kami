"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { setLanguageLive } from "./actions";
import { focus } from "@/components/kit/styles";
import { ReasonDialog } from "@/components/kit/dialogs";


// One button per language. It opens a small box that asks for a reason, then saves.
export function LanguageStatusButton({ code, name, live }: { code: string; name: string; live: boolean }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(setLanguageLive, { error: null, done: false });
  const box = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { if (open) box.current?.focus(); }, [open]);
  useEffect(() => { if (state.done) setOpen(false); }, [state.done]);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)}
        className={`min-h-11 whitespace-nowrap rounded-xl px-4 text-sm font-semibold ${live ? "border border-(--k-field) bg-(--k-card) text-(--k-text)" : "bg-(--k-btn) text-(--k-btn-text)"} ${focus}`}>
        {live ? "Back to draft" : "Make live"}
      </button>
      {open && (
        <ReasonDialog
          id={`reason-${code}`} title={live ? `Move ${name} back to draft` : `Make ${name} live`}
          description={live ? `${name} is removed from the language menu. Nothing is deleted.` : `${name} will show in the language menu for everyone.`}
          close={() => setOpen(false)} action={action} hidden={{ code, live: live ? "false" : "true" }}
          pending={pending} error={state.error} textRef={box}
          text={{ close: "Close", reasonLabel: "Reason (saved in the platform log)", cancel: "Cancel", confirm: "Confirm", saving: "Saving…", savingStatus: "Saving." }}
        />
      )}
    </>
  );
}
