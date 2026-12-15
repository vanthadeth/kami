"use client";

import { useState, useTransition } from "react";
import { useLocalizeError } from "@/lib/errors-context";
import { useRouter } from "next/navigation";
import { ProgressBar, Spinner } from "@/components/ui";
import type { LangId } from "../../../login/strings";
import { createDepartment, deleteDepartment, deletePosition, renameDepartment } from "./actions";
import { fill, plural } from "@/lib/fill";
import type { UsersStrings } from "./users-strings";
import { focus } from "@/components/kit/styles";
import { buttonClass } from "@/components/kit/button";
import { Input } from "@/components/kit/field";
import { Sheet, SheetCancel } from "@/components/kit/sheet";

export type ListKind = "department" | "position";
export type ListItem = { id: string; name: string; count: number };

const REMOVE = { department: deleteDepartment, position: deletePosition };

export function NameDialog({ lang, t: c, businessId, kind, item, close }: { lang: LangId; t: UsersStrings; businessId: string; kind: "department"; item?: ListItem; close: () => void }) {
  const localize = useLocalizeError();
  const t = c.lists[kind];
  const router = useRouter();
  const [name, setName] = useState(item?.name ?? "");
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setErr(t.errName);
    setErr("");
    start(async () => {
      const r = item ? await renameDepartment(businessId, item.id, name) : await createDepartment(businessId, name);
      if ("error" in r) setErr(localize(r.error)); else { router.refresh(); close(); }
    });
  };

  return (
    <Sheet title={item ? t.renameTitle : t.addTitle} close={close} closeLabel={c.close} busy={pending}>
      {pending && <ProgressBar />}
      <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
        <label className="flex flex-col gap-1.5 text-sm font-semibold">{t.nameL}
          <Input value={name} onChange={(e) => { setName(e.target.value); setErr(""); }} maxLength={80} autoComplete="off" placeholder={t.namePh} />
        </label>
        {item && <p className="text-[13px] leading-[18px] text-(--k-muted)">{t.renameNote}</p>}
        {err && <p role="alert" className="rounded-lg bg-(--k-warn-bg) px-3 py-2 text-sm font-semibold text-(--k-warn-text)">{err}</p>}
        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={pending} aria-busy={pending} className={`${buttonClass("primary")} flex-1`}>{pending && <Spinner />}{item ? t.saveName : t.add}</button>
          <SheetCancel label={c.cancel} disabled={pending} className={`${buttonClass("secondary")}`} />
        </div>
      </form>
    </Sheet>
  );
}

export function DeleteDialog({ lang, t: c, businessId, kind, item, close }: { lang: LangId; t: UsersStrings; businessId: string; kind: ListKind; item: ListItem; close: () => void }) {
  const localize = useLocalizeError();
  const t = c.lists[kind];
  const router = useRouter();
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();
  const blocked = item.count > 0;

  const remove = () => {
    setErr("");
    start(async () => {
      const r = await REMOVE[kind](businessId, item.id);
      if ("error" in r) setErr(localize(r.error)); else { router.refresh(); close(); }
    });
  };

  return (
    <Sheet title={fill(t.delQ, { n: item.name })} close={close} closeLabel={c.close} busy={pending}>
      {pending && <ProgressBar />}
      <p className="text-[15px] leading-[22px]">{blocked ? fill(plural(item.count, t.delBlocked_one, t.delBlocked), { n: item.count }) : t.delSub}</p>
      {err && <p role="alert" className="rounded-lg bg-(--k-warn-bg) px-3 py-2 text-sm font-semibold text-(--k-warn-text)">{err}</p>}
      <div className="flex flex-wrap gap-3">
        {!blocked && (
          <button type="button" disabled={pending} aria-busy={pending} onClick={remove} className={`flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#B42318] px-5 text-base font-bold text-white disabled:cursor-progress ${focus}`}>{pending && <Spinner />}{t.delYes}</button>
        )}
        <SheetCancel label={blocked ? c.close : c.cancel} disabled={pending} className={`${buttonClass(blocked ? "primary" : "secondary")} ${blocked ? "flex-1" : ""}`} />
      </div>
    </Sheet>
  );
}
