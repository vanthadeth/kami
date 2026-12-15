"use client";

import { useState, useTransition } from "react";
import { useLocalizeError } from "@/lib/errors-context";
import { useRouter } from "next/navigation";
import { Select } from "@/components/select";
import { ProgressBar, Spinner } from "@/components/ui";
import type { LangId } from "../../../login/strings";
import { createPosition, updatePosition } from "./actions";
import { DeleteDialog, NameDialog, type ListItem } from "./named-list-panel";
import { fill, plural } from "@/lib/fill";
import type { UsersStrings } from "./users-strings";
import { focus } from "@/components/kit/styles";
import { buttonClass } from "@/components/kit/button";
import { Input } from "@/components/kit/field";
import { Sheet, SheetCancel } from "@/components/kit/sheet";

export type PositionItem = { id: string; name: string; count: number; departmentId: string; level: number };
type Dept = ListItem;

const LEVELS = [6, 5, 4, 3, 2, 1];

// Departments and their positions as one tree: each department is a container (positions from L6 down to L1),
// every container ends with "Add position", and the list ends with an "Add department" card.
export function OrgTree({ lang, t: all, businessId, departments, positions }: { lang: LangId; t: UsersStrings; businessId: string; departments: Dept[]; positions: PositionItem[] }) {
  const t = all.tree;
  const d = all.lists.department;
  type Dlg = null | { k: "addPos"; deptId: string } | { k: "editPos" | "delPos"; item: PositionItem } | { k: "addDept" } | { k: "renDept" | "delDept"; item: Dept };
  const [dialog, setDialog] = useState<Dlg>(null);

  const sorted = (list: PositionItem[]) => [...list].sort((a, b) => b.level - a.level || a.name.localeCompare(b.name));
  const unplaced = sorted(positions.filter((p) => !departments.some((x) => x.id === p.departmentId)));
  const groups: { id: string; dept?: Dept; name: string; items: PositionItem[]; warn: boolean }[] = departments.map((x) => ({ id: x.id, dept: x, name: x.name, items: sorted(positions.filter((p) => p.departmentId === x.id)), warn: false }));
  if (unplaced.length > 0) groups.unshift({ id: "none", name: t.noDeptGroup, items: unplaced, warn: true });

  const rowBtn = `h-10 rounded-xl border border-(--k-line) bg-(--k-card) px-3.5 text-sm font-semibold ${focus}`;
  const plus = <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>;

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-lg font-bold">{all.tabOrg}</h2>
      <p className="text-sm leading-5 text-(--k-muted)">{t.intro}</p>

      <div className="flex flex-col gap-4">
        {groups.map((g) => (
          <section key={g.id} aria-label={g.name} className="overflow-hidden rounded-[18px] bg-(--k-card) shadow-[0_1px_2px_rgba(15,42,68,0.06)]">
            <header className={`flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-(--k-line2) px-4 py-2.5 ${g.warn ? "bg-(--k-warn-bg) text-(--k-warn-text)" : "bg-(--k-hover)"}`}>
              <span className="flex min-w-[8rem] flex-1 flex-col">
                <span className="break-words text-[15px] font-bold">{g.name}</span>
                <span className="text-[13px] font-medium opacity-80">{[fill(plural(g.items.length, t.positionsIn_one, t.positionsIn), { n: g.items.length }), g.dept ? fill(plural(g.dept.count, d.count_one, d.count), { n: g.dept.count }) : ""].filter(Boolean).join(" · ")}</span>
              </span>
              {g.dept && (
                <span className="flex gap-2">
                  <button type="button" onClick={() => setDialog({ k: "renDept", item: g.dept as Dept })} aria-label={`${d.rename}: ${g.name}`} className={rowBtn}>{d.rename}</button>
                  <button type="button" onClick={() => setDialog({ k: "delDept", item: g.dept as Dept })} aria-label={`${d.del}: ${g.name}`} className={`${rowBtn} text-(--k-warn-text)`}>{d.del}</button>
                </span>
              )}
            </header>
            {g.warn && <p className="px-4 pt-2 text-[13px] text-(--k-muted)">{t.noDeptHint}</p>}
            <ul className="ml-4 border-l-2 border-(--k-line2) py-1">
              {LEVELS.filter((n) => g.items.some((it) => it.level === n)).map((n) => (
                <li key={n} role="presentation">
                  <h3 className="flex items-center gap-2 pl-4 pr-4 pt-3 text-[13px] font-bold text-(--k-muted)">
                    <span className="flex h-6 min-w-8 items-center justify-center rounded-md bg-(--k-tint) px-1.5 text-xs font-bold text-(--k-link)">L{n}</span>
                    <span>{t.levels[n]}</span>
                  </h3>
                  <ul>
                    {g.items.filter((it) => it.level === n).map((it) => (
                      <li key={it.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 py-2 pl-4 pr-4">
                        <span className="flex min-w-[9rem] flex-1 flex-col">
                          <span className="break-words text-base font-semibold leading-6">{it.name}</span>
                          <span className="text-[13px] leading-[18px] text-(--k-muted)">{fill(plural(it.count, t.count_one, t.count), { n: it.count })}</span>
                        </span>
                        <span className="flex gap-2">
                          <button type="button" onClick={() => setDialog({ k: "editPos", item: it })} aria-label={`${t.edit}: ${it.name}`} className={rowBtn}>{t.edit}</button>
                          <button type="button" onClick={() => setDialog({ k: "delPos", item: it })} aria-label={`${t.del}: ${it.name}`} className={`${rowBtn} text-(--k-warn-text)`}>{t.del}</button>
                        </span>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
              {g.dept && g.items.length === 0 && <li className="py-2 pl-4 pr-4 text-sm text-(--k-muted)">{t.emptyDept}</li>}
              {g.dept && (
                <li className="py-2 pl-4 pr-4">
                  <button type="button" onClick={() => setDialog({ k: "addPos", deptId: g.id })} className={`flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-(--k-field) px-3.5 text-sm font-semibold text-(--k-link) sm:w-auto ${focus}`}>
                    {plus}<span>{t.add}</span>
                  </button>
                </li>
              )}
            </ul>
          </section>
        ))}

        <button type="button" onClick={() => setDialog({ k: "addDept" })} className={`flex flex-col items-center gap-1 rounded-[18px] border border-dashed border-(--k-field) px-4 py-6 text-center ${focus}`}>
          <span className="flex items-center gap-2 text-base font-bold text-(--k-link)">{plus}<span>{t.addDeptCard}</span></span>
          <span className="text-sm text-(--k-muted)">{t.addDeptSub}</span>
        </button>
      </div>

      {dialog?.k === "delPos" ? (
        <DeleteDialog key={`dp${dialog.item.id}`} lang={lang} t={all} businessId={businessId} kind="position" item={dialog.item satisfies ListItem} close={() => setDialog(null)} />
      ) : dialog?.k === "delDept" ? (
        <DeleteDialog key={`dd${dialog.item.id}`} lang={lang} t={all} businessId={businessId} kind="department" item={dialog.item} close={() => setDialog(null)} />
      ) : dialog?.k === "renDept" ? (
        <NameDialog key={`rd${dialog.item.id}`} lang={lang} t={all} businessId={businessId} kind="department" item={dialog.item} close={() => setDialog(null)} />
      ) : dialog?.k === "addDept" ? (
        <NameDialog key="ad" lang={lang} t={all} businessId={businessId} kind="department" close={() => setDialog(null)} />
      ) : dialog ? (
        <PositionDialog key={dialog.k === "editPos" ? `e${dialog.item.id}` : "add"} lang={lang} t={all} businessId={businessId} departments={departments}
          item={dialog.k === "editPos" ? dialog.item : undefined} defaultDept={dialog.k === "addPos" ? dialog.deptId : undefined} close={() => setDialog(null)} />
      ) : null}
    </div>
  );
}

function PositionDialog({ lang, t: c, businessId, departments, item, defaultDept, close }: { lang: LangId; t: UsersStrings; businessId: string; departments: Dept[]; item?: PositionItem; defaultDept?: string; close: () => void }) {
  const localize = useLocalizeError();
  const t = c.tree;
  const router = useRouter();
  const unplaced = !!item && !departments.some((d) => d.id === item.departmentId);
  const [name, setName] = useState(item?.name ?? "");
  const [dept, setDept] = useState(item?.departmentId && !unplaced ? item.departmentId : unplaced ? "" : (defaultDept && defaultDept !== "none" ? defaultDept : departments[0]?.id ?? ""));
  const [level, setLevel] = useState(String(item?.level ?? 1));
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();

  const deptOptions = [...(unplaced || departments.length === 0 ? [{ value: "", label: t.noDept }] : []), ...departments.map((d) => ({ value: d.id, label: d.name }))];
  const levelOptions = LEVELS.map((n) => ({ value: String(n), label: `L${n} · ${t.levels[n]}` }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setErr(t.errName);
    if (!dept && departments.length > 0) return setErr(t.errDept);
    setErr("");
    start(async () => {
      const input = { name, departmentId: dept, level: Number(level) };
      const r = item ? await updatePosition(businessId, item.id, input) : await createPosition(businessId, input);
      if ("error" in r) setErr(localize(r.error)); else { router.refresh(); close(); }
    });
  };

  return (
    <Sheet title={item ? t.editTitle : t.addTitle} close={close} closeLabel={c.close} busy={pending}>
      {pending && <ProgressBar />}
      <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
        <label className="flex flex-col gap-1.5 text-sm font-semibold">{t.nameL}
          <Input value={name} onChange={(e) => { setName(e.target.value); setErr(""); }} maxLength={80} autoComplete="off" placeholder={t.namePh} />
        </label>
        <div className="flex flex-col gap-1.5 text-sm font-semibold">{t.deptL}
          <Select ariaLabel={t.deptL} value={dept} onChange={(v) => { setDept(v); setErr(""); }} options={deptOptions} />
        </div>
        <div className="flex flex-col gap-1.5 text-sm font-semibold">{t.levelL}
          <Select ariaLabel={t.levelL} value={level} onChange={setLevel} options={levelOptions} />
        </div>
        {item && <p className="text-[13px] leading-[18px] text-(--k-muted)">{t.renameNote} {t.moveNote}</p>}
        {err && <p role="alert" className="rounded-lg bg-(--k-warn-bg) px-3 py-2 text-sm font-semibold text-(--k-warn-text)">{err}</p>}
        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={pending} aria-busy={pending} className={`${buttonClass("primary")} flex-1`}>{pending && <Spinner />}{item ? t.save : t.add}</button>
          <SheetCancel label={c.cancel} disabled={pending} className={`${buttonClass("secondary")}`} />
        </div>
      </form>
    </Sheet>
  );
}
