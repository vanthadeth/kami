"use client";

import { useState, useTransition } from "react";
import { useLocalizeError } from "@/lib/errors-context";
import { ProgressBar, Spinner } from "@/components/ui";
import { Select } from "@/components/select";
import { useRouter } from "next/navigation";
import type { LangId } from "../../../login/strings";
import { createRole, deleteRole, setRolePermission, updateRole } from "./actions";
import { Sheet, SheetCancel } from "./invite-ui";
import { fill, plural } from "@/lib/fill";
import type { UsersStrings } from "./users-strings";
import { field, focus } from "@/components/kit/styles";
import { buttonClass } from "@/components/kit/button";

export type Row = { view: string; create: string; edit: string; del: string };
export type RoleData = { key: string; name: string; description: string; builtin: boolean; count: number; perms: Record<string, Row> };

export const WORK = ["contacts", "sales", "inventory", "employees", "reports"];
export const ADMIN = ["users", "settings", "subscription"];
export const ACTIONS = ["view", "create", "edit", "del"] as const;
export const RANK: Record<string, number> = { none: 0, own: 1, team: 2, all: 3 };
export const NONE: Row = { view: "none", create: "none", edit: "none", del: "none" };
export const ALL: Row = { view: "all", create: "all", edit: "all", del: "all" };

export function RolesPanel({ lang, t, businessId, roles }: { lang: LangId; t: UsersStrings; businessId: string; roles: RoleData[] }) {
  const localize = useLocalizeError();
  const router = useRouter();
  const [sel, setSel] = useState(roles.find((r) => r.key === "manager")?.key ?? roles[0]?.key ?? "owner");
  const [edits, setEdits] = useState<Record<string, Record<string, Row>>>({});   // changes not yet refreshed from the server
  const [status, setStatus] = useState("");
  const [err, setErr] = useState("");
  const [dialog, setDialog] = useState<"" | "create" | "edit">("");
  const [pending, start] = useTransition();

  const role = roles.find((r) => r.key === sel) ?? roles[0];
  if (!role) return null;
  const isOwner = role.key === "owner";
  const name = (r: RoleData) => (r.builtin ? t.roles[r.key] ?? r.name : r.name);
  const desc = (r: RoleData) => (r.builtin ? t.roleDesc[r.key] ?? r.description : r.description);
  const rowOf = (app: string): Row => (isOwner ? ALL : edits[role.key]?.[app] ?? role.perms[app] ?? NONE);

  const change = (app: string, action: (typeof ACTIONS)[number], value: string) => {
    const cur = rowOf(app);
    const n: Row = { ...cur, [action]: value };
    if (action === "view") ACTIONS.forEach((a) => { if (RANK[n[a]] > RANK[value]) n[a] = value; });
    else if (RANK[value] > RANK[n.view]) n.view = value;
    const before = edits[role.key];
    setEdits({ ...edits, [role.key]: { ...before, [app]: n } });
    setErr(""); setStatus(t.saving);
    start(async () => {
      const r = await setRolePermission(businessId, role.key, app, n);
      if ("error" in r) {
        setEdits((e) => ({ ...e, [role.key]: { ...e[role.key], [app]: cur } }));
        setErr(localize(r.error)); setStatus("");
      } else setStatus(t.saved);
    });
  };

  const appRow = (app: string) => {
    const scoped = WORK.includes(app);
    const locked = app === "users" && !isOwner;
    const row = rowOf(app);
    const options = scoped ? ["none", "own", "team", "all"] : ["none", "all"];
    return (
      <div key={app} role="row" className="grid grid-cols-2 items-center gap-x-3 gap-y-2 border-t border-(--k-line2) px-4 py-3 md:grid-cols-[minmax(150px,1.4fr)_repeat(4,minmax(90px,1fr))] md:gap-3">
        <span role="rowheader" className="col-span-2 text-[15px] font-semibold md:col-span-1">{t.appNames[app]}</span>
        {locked ? (
          <span role="cell" className="col-span-2 flex items-center gap-1.5 text-sm font-semibold text-(--k-muted) md:col-span-4">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
            {t.ownerOnly}
          </span>
        ) : ACTIONS.map((a) => (
          <label key={a} role="cell" className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-(--k-muted) md:sr-only">{t.act[a]}</span>
            {isOwner ? (
              <span className="flex h-11 items-center rounded-[10px] bg-(--k-ok-bg) px-3 text-sm font-semibold text-(--k-ok-text)">{t.lv.all}</span>
            ) : (
              <Select size="sm" ariaLabel={`${t.appNames[app]} · ${t.act[a]}`} value={row[a]} onChange={(v) => change(app, a, v)}
                options={options.map((o) => ({ value: o, label: t.lv[o] }))} />
            )}
          </label>
        ))}
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="min-w-40 flex-1 text-lg font-bold">{t.rolesHead}</h2>
        <button type="button" onClick={() => setDialog("create")} className={`flex min-h-11 items-center gap-2 rounded-xl border border-(--k-line) bg-(--k-card) px-3.5 text-sm font-semibold ${focus}`}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
          <span>{t.createRole}</span>
        </button>
      </div>

      <label className="flex flex-col gap-1.5 text-sm font-semibold"><span className="sr-only">{t.rolesHead}</span>
        <Select value={role.key} onChange={(v) => { setSel(v); setErr(""); setStatus(""); }} options={roles.map((r) => ({ value: r.key, label: `${name(r)} · ${fill(plural(r.count, t.memberCount_one, t.memberCount), { n: r.count })}` }))} />
      </label>

      <section aria-labelledby="rp-h" className="flex flex-col gap-3.5 rounded-[18px] bg-(--k-card) p-4 shadow-[0_1px_2px_rgba(15,42,68,0.06)]">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h3 id="rp-h" className="text-[17px] font-bold">{name(role)}</h3>
          <span className="text-[13px] text-(--k-muted)">{fill(plural(role.count, t.memberCount_one, t.memberCount), { n: role.count })}</span>
          <span className="flex-1" />
          {!role.builtin && (
            <button type="button" onClick={() => setDialog("edit")} className={`h-11 rounded-xl border border-(--k-line) px-3.5 text-sm font-semibold ${focus}`}>{t.editRole}</button>
          )}
        </div>
        {desc(role) && <p className="text-[15px] leading-[22px]">{desc(role)}</p>}
        <p className="text-[13px] leading-[18px] text-(--k-muted)">{isOwner ? t.ownerRoleNote : role.builtin ? t.builtinNote : ""}</p>

        <div role="table" aria-label={t.apps} className="rounded-[14px] border border-(--k-line2)">
          <div role="row" className="hidden grid-cols-[minmax(150px,1.4fr)_repeat(4,minmax(90px,1fr))] gap-3 rounded-t-[13px] bg-(--k-bg) px-4 py-2.5 text-[13px] font-semibold text-(--k-muted) md:grid">
            <span role="columnheader">{t.apps}</span>
            {ACTIONS.map((a) => <span key={a} role="columnheader">{t.act[a]}</span>)}
          </div>
          {WORK.map(appRow)}
          <div role="row" className="border-t border-(--k-line2) bg-(--k-bg) px-4 py-2 text-[13px] font-semibold text-(--k-muted)"><span role="columnheader">{t.admin}</span></div>
          {ADMIN.map(appRow)}
        </div>
        <p className="text-[13px] leading-[18px] text-(--k-muted)">{t.permIntro} {t.lvHelp}</p>
        {pending && <ProgressBar />}
        <div aria-live="polite" className="min-h-5 text-sm font-semibold">
          {err ? <span role="alert" className="text-(--k-warn-text)">{err}</span> : <span className="text-(--k-muted)">{pending ? t.saving : status}</span>}
        </div>
      </section>

      {dialog && (
        <RoleDialog key={dialog + role.key} lang={lang} t={t} businessId={businessId} mode={dialog} role={role} roles={roles}
          close={() => setDialog("")} done={(key) => { setDialog(""); if (key) setSel(key); router.refresh(); }} />
      )}
    </div>
  );
}

function RoleDialog({ lang, t, businessId, mode, role, roles, close, done }: {
  lang: LangId; t: UsersStrings; businessId: string; mode: "create" | "edit"; role: RoleData; roles: RoleData[]; close: () => void; done: (key?: string) => void;
}) {
  const localize = useLocalizeError();
  const [name, setName] = useState(mode === "edit" ? role.name : "");
  const [desc, setDesc] = useState(mode === "edit" ? role.description : "");
  const [from, setFrom] = useState(roles.find((r) => r.key === "staff")?.key ?? roles[0].key);
  const [err, setErr] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [pending, start] = useTransition();
  const label = (r: RoleData) => (r.builtin ? t.roles[r.key] ?? r.name : r.name);

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setErr(t.errRName);
    setErr("");
    start(async () => {
      const r = mode === "create" ? await createRole(businessId, { name, description: desc, from }) : await updateRole(businessId, role.key, { name, description: desc });
      if ("error" in r) setErr(localize(r.error)); else done(mode === "create" ? r.key : undefined);
    });
  };
  const remove = () => start(async () => {
    const r = await deleteRole(businessId, role.key);
    if ("error" in r) { setErr(localize(r.error)); setConfirm(false); } else done("manager");
  });

  return (
    <Sheet title={mode === "create" ? t.createRole : t.editRole} close={close} closeLabel={t.close} busy={pending}>
      {pending && <ProgressBar />}
      <form onSubmit={save} className="flex flex-col gap-4" noValidate>
        <label className="flex flex-col gap-1.5 text-sm font-semibold">{t.roleNameL}
          <input value={name} onChange={(e) => { setName(e.target.value); setErr(""); }} maxLength={40} className={`${field} font-normal`} />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-semibold">{t.roleDescL}
          <input value={desc} onChange={(e) => setDesc(e.target.value)} maxLength={200} className={`${field} font-normal`} />
        </label>
        {mode === "create" && (
          <label className="flex flex-col gap-1.5 text-sm font-semibold">{t.startFrom}
            <Select value={from} onChange={setFrom} options={roles.filter((r) => r.key !== "owner").map((r) => ({ value: r.key, label: label(r) }))} />
          </label>
        )}
        {err && <p role="alert" className="rounded-lg bg-(--k-warn-bg) px-3 py-2 text-sm font-semibold text-(--k-warn-text)">{err}</p>}
        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={pending} aria-busy={pending && !confirm} className={`${buttonClass("primary")} flex-1`}>{pending && !confirm && <Spinner />}{mode === "create" ? t.createRole : t.saveRole}</button>
          <SheetCancel label={t.cancel} disabled={pending} className={`${buttonClass("secondary")}`} />
        </div>
      </form>
      {mode === "edit" && (
        <div className="flex flex-col gap-2 border-t border-(--k-line2) pt-4">
          {role.count > 0 ? (
            <p className="text-sm text-(--k-muted)">{fill(plural(role.count, t.delBlocked_one, t.delBlocked), { n: role.count })}</p>
          ) : confirm ? (
            <div className="flex flex-col gap-3 rounded-xl border border-(--k-warn-text) p-3.5">
              <h3 className="text-base font-bold text-(--k-warn-text)">{fill(t.delQ, { n: role.name })}</h3>
              <div className="flex flex-wrap gap-2">
                <button type="button" disabled={pending} aria-busy={pending} onClick={remove} className={`flex h-11 items-center gap-2 rounded-xl bg-[#B42318] px-4 text-sm font-bold text-white disabled:cursor-progress ${focus}`}>{pending && <Spinner />}{t.delYes}</button>
                <button type="button" disabled={pending} onClick={() => setConfirm(false)} className={`h-11 rounded-xl border border-(--k-line) px-4 text-sm font-semibold ${focus}`}>{t.keep}</button>
              </div>
            </div>
          ) : (
            <>
              <p className="text-sm text-(--k-muted)">{t.delSub}</p>
              <button type="button" onClick={() => setConfirm(true)} className={`h-11 w-fit rounded-xl border border-(--k-warn-text) px-4 text-sm font-semibold text-(--k-warn-text) ${focus}`}>{t.delRole}</button>
            </>
          )}
        </div>
      )}
    </Sheet>
  );
}
