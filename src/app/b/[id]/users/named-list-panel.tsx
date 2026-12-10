"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ProgressBar, Spinner } from "@/components/ui";
import type { LangId } from "../../../login/strings";
import { createDepartment, createPosition, deleteDepartment, deletePosition, renameDepartment, renamePosition } from "./actions";
import { Sheet, btn, field, focus } from "./invite-ui";
import { USERS_STRINGS } from "./users-strings";

export type ListKind = "department" | "position";
export type ListItem = { id: string; name: string; count: number };

const ACTIONS = {
  department: { create: createDepartment, rename: renameDepartment, remove: deleteDepartment },
  position: { create: createPosition, rename: renamePosition, remove: deletePosition },
};

// A simple list the owner keeps: add, rename, delete, with how many people use each one.
// Used for departments and positions.
export function NamedListPanel({ lang, businessId, kind, items }: { lang: LangId; businessId: string; kind: ListKind; items: ListItem[] }) {
  const t = USERS_STRINGS[lang].lists[kind];
  const [dialog, setDialog] = useState<null | { mode: "add" } | { mode: "rename" | "delete"; item: ListItem }>(null);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="min-w-40 flex-1 text-lg font-bold">{t.title}</h2>
        <button type="button" onClick={() => setDialog({ mode: "add" })} className={`flex min-h-11 items-center gap-2 rounded-xl border border-(--k-line) bg-(--k-card) px-3.5 text-sm font-semibold ${focus}`}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
          <span>{t.add}</span>
        </button>
      </div>
      <p className="text-sm leading-5 text-(--k-muted)">{t.intro}</p>

      {items.length === 0 ? (
        <p className="rounded-[18px] border border-dashed border-(--k-field) px-4 py-6 text-center text-sm text-(--k-muted)">{t.empty}</p>
      ) : (
        <ul className="overflow-hidden rounded-[18px] bg-(--k-card) shadow-[0_1px_2px_rgba(15,42,68,0.06)]">
          {items.map((it, i) => (
            <li key={it.id} className={`flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 ${i > 0 ? "border-t border-(--k-line2)" : ""}`}>
              <span className="flex min-w-[10rem] flex-1 flex-col">
                <span className="break-words text-base font-semibold leading-6">{it.name}</span>
                <span className="text-[13px] leading-[18px] text-(--k-muted)">{t.count(it.count)}</span>
              </span>
              <span className="flex gap-2">
                <button type="button" onClick={() => setDialog({ mode: "rename", item: it })} aria-label={`${t.rename}: ${it.name}`} className={`h-10 rounded-xl border border-(--k-line) bg-(--k-card) px-3.5 text-sm font-semibold ${focus}`}>{t.rename}</button>
                <button type="button" onClick={() => setDialog({ mode: "delete", item: it })} aria-label={`${t.del}: ${it.name}`} className={`h-10 rounded-xl border border-(--k-line) bg-(--k-card) px-3.5 text-sm font-semibold text-(--k-warn-text) ${focus}`}>{t.del}</button>
              </span>
            </li>
          ))}
        </ul>
      )}

      {dialog?.mode === "delete" ? (
        <DeleteDialog key={`d${dialog.item.id}`} lang={lang} businessId={businessId} kind={kind} item={dialog.item} close={() => setDialog(null)} />
      ) : dialog ? (
        <NameDialog key={dialog.mode === "rename" ? `r${dialog.item.id}` : "add"} lang={lang} businessId={businessId} kind={kind}
          item={dialog.mode === "rename" ? dialog.item : undefined} close={() => setDialog(null)} />
      ) : null}
    </div>
  );
}

function NameDialog({ lang, businessId, kind, item, close }: { lang: LangId; businessId: string; kind: ListKind; item?: ListItem; close: () => void }) {
  const t = USERS_STRINGS[lang].lists[kind];
  const c = USERS_STRINGS[lang];
  const router = useRouter();
  const [name, setName] = useState(item?.name ?? "");
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setErr(t.errName);
    setErr("");
    start(async () => {
      const r = item ? await ACTIONS[kind].rename(businessId, item.id, name) : await ACTIONS[kind].create(businessId, name);
      if ("error" in r) setErr(r.error); else { router.refresh(); close(); }
    });
  };

  return (
    <Sheet title={item ? t.renameTitle : t.addTitle} close={close} closeLabel={c.close}>
      {pending && <ProgressBar />}
      <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
        <label className="flex flex-col gap-1.5 text-sm font-semibold">{t.nameL}
          <input value={name} onChange={(e) => { setName(e.target.value); setErr(""); }} maxLength={80} autoComplete="off" placeholder={t.namePh} className={`${field} font-normal`} />
        </label>
        {item && <p className="text-[13px] leading-[18px] text-(--k-muted)">{t.renameNote}</p>}
        {err && <p role="alert" className="rounded-lg bg-(--k-warn-bg) px-3 py-2 text-sm font-semibold text-(--k-warn-text)">{err}</p>}
        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={pending} aria-busy={pending} className={`${btn} flex-1 bg-(--k-btn) text-(--k-btn-text)`}>{pending && <Spinner />}{item ? t.saveName : t.add}</button>
          <button type="button" onClick={close} disabled={pending} className={`${btn} border border-(--k-line) text-(--k-text)`}>{c.cancel}</button>
        </div>
      </form>
    </Sheet>
  );
}

function DeleteDialog({ lang, businessId, kind, item, close }: { lang: LangId; businessId: string; kind: ListKind; item: ListItem; close: () => void }) {
  const t = USERS_STRINGS[lang].lists[kind];
  const c = USERS_STRINGS[lang];
  const router = useRouter();
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();
  const blocked = item.count > 0;

  const remove = () => {
    setErr("");
    start(async () => {
      const r = await ACTIONS[kind].remove(businessId, item.id);
      if ("error" in r) setErr(r.error); else { router.refresh(); close(); }
    });
  };

  return (
    <Sheet title={t.delQ(item.name)} close={close} closeLabel={c.close}>
      {pending && <ProgressBar />}
      <p className="text-[15px] leading-[22px]">{blocked ? t.delBlocked(item.count) : t.delSub}</p>
      {err && <p role="alert" className="rounded-lg bg-(--k-warn-bg) px-3 py-2 text-sm font-semibold text-(--k-warn-text)">{err}</p>}
      <div className="flex flex-wrap gap-3">
        {!blocked && (
          <button type="button" disabled={pending} aria-busy={pending} onClick={remove} className={`flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#B42318] px-5 text-base font-bold text-white disabled:cursor-progress ${focus}`}>{pending && <Spinner />}{t.delYes}</button>
        )}
        <button type="button" onClick={close} disabled={pending} className={`${btn} ${blocked ? "flex-1 bg-(--k-btn) text-(--k-btn-text)" : "border border-(--k-line) text-(--k-text)"}`}>{blocked ? c.close : c.cancel}</button>
      </div>
    </Sheet>
  );
}
