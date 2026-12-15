"use client";

import { LiveStatus, ProgressBar, Spinner } from "../ui";
import { TextArea } from "./field";
import { focus } from "./styles";
import { Sheet, SheetCancel } from "./sheet";

const cancelCls = `min-h-12 rounded-xl border border-(--k-field) px-5 text-base font-semibold disabled:opacity-60 ${focus}`;
const confirmCls = `flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 text-base font-semibold disabled:opacity-60 ${focus}`;

type ReasonProps = {
  title: string;
  description?: string;
  /** Called after the sheet has slid away. */
  close: () => void;
  /** Form action that saves. The form posts `reason` and any `hidden` values. */
  action: (formData: FormData) => void;
  hidden?: Record<string, string>;
  pending: boolean;
  error?: string | null;
  textRef?: React.Ref<HTMLTextAreaElement>;
  id: string;
  text: { close: string; reasonLabel: string; cancel: string; confirm: string; saving: string; savingStatus: string };
};

// Sheet that asks for a reason (3 letters or more) before a change is saved. The reason goes to the log.
export function ReasonDialog({ title, description, close, action, hidden = {}, pending, error, textRef, id, text }: ReasonProps) {
  return (
    <Sheet title={title} close={close} closeLabel={text.close} busy={pending}>
      <form action={action} className="flex flex-col gap-3">
        {pending && <ProgressBar />}
        <LiveStatus>{pending ? text.savingStatus : error ?? ""}</LiveStatus>
        {Object.entries(hidden).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
        {description && <p className="text-[15px] text-(--k-muted)">{description}</p>}
        <label htmlFor={id} className="text-sm font-semibold">{text.reasonLabel}</label>
        <TextArea id={id} ref={textRef} name="reason" required minLength={3} rows={2} disabled={pending} />
        {error && <p role="alert" className="kami-shake text-sm text-(--k-danger)">{error}</p>}
        <div className="flex justify-end gap-2">
          <SheetCancel label={text.cancel} disabled={pending} className={cancelCls} />
          <button type="submit" disabled={pending} className={`${confirmCls} bg-(--k-btn) text-(--k-btn-text)`}>
            {pending ? (<><Spinner /> {text.saving}</>) : text.confirm}
          </button>
        </div>
      </form>
    </Sheet>
  );
}

type ConfirmProps = {
  title: string;
  body?: string;
  close: () => void;
  onConfirm: () => void;
  pending?: boolean;
  /** Red confirm button for destructive actions. */
  danger?: boolean;
  text: { close: string; cancel: string; confirm: string };
};

// "Are you sure?" sheet. Say what will happen in the title. The safe button is Cancel, on the left.
export function ConfirmDialog({ title, body, close, onConfirm, pending = false, danger = false, text }: ConfirmProps) {
  return (
    <Sheet title={title} close={close} closeLabel={text.close} busy={pending}>
      {body && <p className="text-[15px] text-(--k-muted)">{body}</p>}
      <div className="flex justify-end gap-2">
        <SheetCancel label={text.cancel} disabled={pending} className={cancelCls} />
        <button type="button" onClick={onConfirm} disabled={pending} aria-busy={pending || undefined}
          className={`${confirmCls} ${danger ? "bg-(--k-danger) text-(--k-bg)" : "bg-(--k-btn) text-(--k-btn-text)"}`}>
          {pending && <Spinner />}{text.confirm}
        </button>
      </div>
    </Sheet>
  );
}
