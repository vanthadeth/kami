"use client";

import { useRef, useState, useTransition } from "react";
import { useLocalizeError } from "@/lib/errors-context";
import { useRouter } from "next/navigation";
import { ProgressBar, Spinner } from "@/components/ui";
import { Select } from "@/components/select";
import { initials, logoColor } from "../../../home-strings";
import type { LangId } from "../../../login/strings";
import { resetMemberPermissions, setMemberPermission, setMemberStatus, updateMember } from "./actions";
import { Sheet, type PosOpt, type RoleOption } from "./invite-ui";
import { ACTIONS, ADMIN, NONE, RANK, WORK, type Row } from "./roles-panel";
import { fill, plural } from "@/lib/fill";
import type { UsersStrings } from "./users-strings";
import type { MemberRow } from "./users-view";
import { field, focus } from "@/components/kit/styles";
import { buttonClass } from "@/components/kit/button";

const statusPill: Record<string, string> = {
  active: "bg-(--k-ok-bg) text-(--k-ok-text)", suspended: "bg-(--k-warn-bg) text-(--k-warn-text)", discharged: "bg-(--k-ro-bg) text-(--k-ro-text)",
};
const quiet = `flex h-11 items-center justify-center gap-2 rounded-xl border border-(--k-line) bg-(--k-card) px-4 text-sm font-semibold text-(--k-text) disabled:opacity-60 ${focus}`;

export function ManageButton({ lang, t, businessId, member, roles, departments, positions, basePerms }: {
  lang: LangId; t: UsersStrings; businessId: string; member: MemberRow; roles: RoleOption[]; departments: string[]; positions: PosOpt[]; basePerms: Record<string, Row>;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label={`${t.manage} ${member.name}`}
        className={`h-11 shrink-0 rounded-xl border border-(--k-line) bg-(--k-card) px-3.5 text-sm font-semibold text-(--k-text) ${focus}`}>{t.manage}</button>
      {open && <ManageDialog lang={lang} t={t} businessId={businessId} member={member} roles={roles} departments={departments} positions={positions} basePerms={basePerms} close={() => setOpen(false)} />}
    </>
  );
}

function ManageDialog({ lang, t, businessId, member, roles, departments, positions, basePerms, close }: {
  lang: LangId; t: UsersStrings; businessId: string; member: MemberRow; roles: RoleOption[]; departments: string[]; positions: PosOpt[]; basePerms: Record<string, Row>; close: () => void;
}) {
  const localize = useLocalizeError();
  const router = useRouter();
  const [tab, setTab] = useState<"details" | "access">("details");
  const [pos, setPos] = useState(member.jobTitle);
  const [dept, setDept] = useState(member.department);
  const [role, setRole] = useState(member.role);
  const [ov, setOv] = useState<Record<string, Row>>(member.ov);
  const [confirm, setConfirm] = useState<"" | "suspend" | "discharge">("");
  const [reason, setReason] = useState("");
  const [err, setErr] = useState("");
  const [note, setNote] = useState("");
  const [which, setWhich] = useState("");
  const [pending, start] = useTransition();
  const touched = useRef(false);   // overrides changed: refresh the list when the dialog closes

  const done = () => { if (touched.current) router.refresh(); close(); };
  const run = (name: string, fn: () => Promise<{ ok: true } | { error: string }>, after?: () => void, undo?: () => void) => {
    setErr(""); setNote(""); setWhich(name);
    start(async () => {
      const r = await fn();
      if ("error" in r) { setErr(localize(r.error)); undo?.(); } else after?.();
    });
  };

  const sub = [member.jobTitle, member.department].filter(Boolean).join(" · ");
  const roleLabel = (key: string) => roles.find((r) => r.key === key)?.label ?? key;
  const deptOptions = [{ value: "", label: t.noDept }, ...departments.map((d) => ({ value: d, label: d })),
    ...(dept && !departments.includes(dept) ? [{ value: dept, label: dept }] : [])];
  const inDept = positions.filter((p) => p.department === dept).map((p) => p.name);
  const posOptions = [{ value: "", label: t.noPosition }, ...inDept.map((p) => ({ value: p, label: p })),
    ...(pos && !inDept.includes(pos) ? [{ value: pos, label: pos }] : [])];
  const roleOptions = roles.some((r) => r.key === role) ? roles : [...roles, { key: role, label: roleLabel(role) }];

  const saveDetails = (e: React.FormEvent) => {
    e.preventDefault();
    run("save", () => updateMember(businessId, member.userId, { position: pos, department: dept, role }), () => setNote(t.saved));
  };
  const changeStatus = (to: "active" | "suspended" | "discharged") =>
    run(`st-${to}`, () => setMemberStatus(businessId, member.userId, to, to === "suspended" ? reason : ""), () => done());

  // Access ----------------------------------------------------------------------------------
  const baseRow = (app: string): Row => basePerms[app] ?? NONE;
  const rowOf = (app: string): Row => ov[app] ?? baseRow(app);
  const same = (a: Row, b: Row) => ACTIONS.every((x) => a[x] === b[x]);
  const change = (app: string, action: (typeof ACTIONS)[number], value: string) => {
    const cur = rowOf(app);
    const n: Row = { ...cur, [action]: value };
    if (action === "view") ACTIONS.forEach((a) => { if (RANK[n[a]] > RANK[value]) n[a] = value; });
    else if (RANK[value] > RANK[n.view]) n.view = value;
    const back = same(n, baseRow(app));   // same as the role's default: not an override at all
    const before = ov;
    const next = { ...ov };
    if (back) delete next[app]; else next[app] = n;
    setOv(next); touched.current = true;
    run(`ov-${app}`, () => setMemberPermission(businessId, member.userId, app, back ? null : n), () => setNote(t.saved), () => setOv(before));
  };
  const useRoleDefault = (app: string) => {
    const before = ov;
    const next = { ...ov }; delete next[app];
    setOv(next); touched.current = true;
    run(`ov-${app}`, () => setMemberPermission(businessId, member.userId, app, null), () => setNote(t.saved), () => setOv(before));
  };
  const resetAll = () => {
    const before = ov;
    setOv({}); touched.current = true;
    run("reset", () => resetMemberPermissions(businessId, member.userId), () => setNote(t.saved), () => setOv(before));
  };
  const nOv = Object.keys(ov).length;

  const appRow = (app: string) => {
    const scoped = WORK.includes(app);
    const locked = app === "users";
    const row = rowOf(app);
    const isOv = !!ov[app];
    const options = (scoped ? ["none", "own", "team", "all"] : ["none", "all"]).map((o) => ({ value: o, label: t.lv[o] }));
    return (
      <li key={app} className="flex flex-col gap-2 border-t border-(--k-line2) px-3.5 py-3 first:border-t-0">
        <span className="flex flex-wrap items-center gap-2">
          <span className="flex-1 text-[15px] font-semibold">{t.appNames[app]}</span>
          {isOv && !locked && (
            <>
              <span className="inline-flex h-[22px] items-center rounded-full bg-(--k-grace-bg) px-2 text-xs font-semibold text-(--k-grace-text)">{t.override}</span>
              <button type="button" disabled={pending} onClick={() => useRoleDefault(app)} aria-label={`${t.useRole}: ${t.appNames[app]}`}
                className={`h-9 rounded-lg px-1.5 text-[13px] font-semibold text-(--k-link) ${focus}`}>{t.useRole}</button>
            </>
          )}
        </span>
        {locked ? (
          <span className="flex items-center gap-1.5 text-sm font-semibold text-(--k-muted)">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
            {t.ownerOnly}
          </span>
        ) : (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {ACTIONS.map((a) => (
              <label key={a} className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-(--k-muted)">{t.act[a]}</span>
                <Select size="sm" ariaLabel={`${t.appNames[app]} · ${t.act[a]}`} value={row[a]} onChange={(v) => change(app, a, v)} options={options} />
              </label>
            ))}
          </div>
        )}
      </li>
    );
  };

  return (
    <Sheet title={t.mTitle} close={done} closeLabel={t.close} wide busy={pending}>
      {pending && <ProgressBar />}
      <div className="flex items-center gap-3 rounded-2xl bg-(--k-bg) p-3">
        <span aria-hidden="true" style={{ background: logoColor(member.name || member.userId) }} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[15px] font-bold text-[#0B1F33]">{initials(member.name) || "?"}</span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="break-words text-base font-semibold leading-6">{member.name || "—"}</span>
          {sub && <span className="text-sm leading-5 text-(--k-muted)">{sub}</span>}
        </span>
        <span className={`inline-flex h-6 shrink-0 items-center rounded-full px-2.5 text-xs font-semibold ${statusPill[member.status] ?? ""}`}>{t.status[member.status] ?? member.status}</span>
      </div>

      {confirm ? (
        <div role="alertdialog" aria-labelledby="cf-h" className="flex flex-col gap-3 rounded-xl border border-(--k-warn-text) p-4">
          <h3 id="cf-h" className="text-base font-bold text-(--k-warn-text)">{confirm === "suspend" ? fill(t.suspendQ, { n: member.name }) : fill(t.confirmQ, { n: member.name })}</h3>
          <p className="text-sm leading-5">{confirm === "suspend" ? t.suspendSub : t.dischargeSub}</p>
          {confirm === "suspend" && (
            <label className="flex flex-col gap-1.5 text-sm font-semibold">{t.reasonLbl}
              <input value={reason} onChange={(e) => setReason(e.target.value)} maxLength={200} placeholder={t.reasonPh} autoComplete="off" className={`${field} font-normal`} />
            </label>
          )}
          {err && <p role="alert" className="rounded-lg bg-(--k-warn-bg) px-3 py-2 text-sm font-semibold text-(--k-warn-text)">{err}</p>}
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={pending} aria-busy={pending} onClick={() => changeStatus(confirm === "suspend" ? "suspended" : "discharged")}
              className={`flex h-11 items-center gap-2 rounded-xl bg-[#B42318] px-4 text-sm font-bold text-white disabled:cursor-progress ${focus}`}>
              {pending && <Spinner />}{confirm === "suspend" ? t.suspendYes : t.confirmYes}
            </button>
            <button type="button" disabled={pending} onClick={() => { setConfirm(""); setErr(""); }} className={quiet}>{t.cancel}</button>
          </div>
        </div>
      ) : (
        <>
          <div role="group" aria-label={t.sections} className="flex gap-1 rounded-xl bg-(--k-line2) p-1">
            {(["details", "access"] as const).map((k) => (
              <button key={k} type="button" aria-pressed={tab === k} onClick={() => { setTab(k); setErr(""); setNote(""); }}
                className={`min-h-11 flex-1 rounded-[10px] px-3.5 text-sm font-semibold ${focus} ${tab === k ? "bg-(--k-card) text-(--k-text) shadow-sm" : "text-(--k-muted)"}`}>
                {k === "details" ? t.tDetails : <>{t.tAccess}{nOv > 0 && <> · {fill(plural(nOv, t.overridesN_one, t.overridesN), { n: nOv })}</>}</>}
              </button>
            ))}
          </div>

          {tab === "details" ? (
            <div className="flex flex-col gap-4">
              <form onSubmit={saveDetails} className="flex flex-col gap-4" noValidate>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="flex flex-col gap-1.5 text-sm font-semibold">{t.lblDept}
                    <Select value={dept} onChange={(v) => { setDept(v); setPos(""); }} options={deptOptions} />
                  </label>
                  <label className="flex flex-col gap-1.5 text-sm font-semibold">{t.lblPos}
                    <Select value={pos} onChange={setPos} options={posOptions} />
                  </label>
                </div>
                <label className="flex flex-col gap-1.5 text-sm font-semibold">{t.lblRole}
                  <Select value={role} onChange={setRole} options={roleOptions.map((r) => ({ value: r.key, label: r.label }))} />
                  {t.roleDesc[role] && <span className="text-[13px] font-normal leading-[18px] text-(--k-muted)">{t.roleDesc[role]}</span>}
                </label>
                <p className="text-[13px] leading-[18px] text-(--k-muted)">{t.saveHint}</p>
                <button type="submit" disabled={pending} aria-busy={pending && which === "save"} className={`${buttonClass("primary")}`}>
                  {pending && which === "save" && <Spinner />}{t.save}
                </button>
              </form>

              <section aria-labelledby="st-h" className="flex flex-col gap-2.5 border-t border-(--k-line2) pt-4">
                <span className="flex items-center gap-2">
                  <h3 id="st-h" className="flex-1 text-base font-bold">{t.fStatus}</h3>
                  <span className={`inline-flex h-6 items-center rounded-full px-2.5 text-xs font-semibold ${statusPill[member.status] ?? ""}`}>{t.status[member.status] ?? member.status}</span>
                </span>
                <p className="text-sm leading-5 text-(--k-muted)">{t.stDesc[member.status]}{member.reason && member.status !== "active" ? ` ${fill(t.reasonIs, { r: member.reason })}` : ""}</p>
                <div className="flex flex-wrap gap-2">
                  {member.status === "active" && (
                    <>
                      <button type="button" className={quiet} onClick={() => { setErr(""); setConfirm("suspend"); }}>{t.fSuspend}</button>
                      <button type="button" className={quiet} onClick={() => { setErr(""); setConfirm("discharge"); }}>{t.fDischarge}</button>
                    </>
                  )}
                  {member.status === "suspended" && (
                    <>
                      <button type="button" disabled={pending} aria-busy={pending && which === "st-active"} className={quiet} onClick={() => changeStatus("active")}>{pending && which === "st-active" && <Spinner />}{t.fActivate}</button>
                      <button type="button" className={quiet} onClick={() => { setErr(""); setConfirm("discharge"); }}>{t.fDischarge}</button>
                    </>
                  )}
                  {member.status === "discharged" && (
                    <button type="button" disabled={pending} aria-busy={pending && which === "st-active"} className={quiet} onClick={() => changeStatus("active")}>{pending && which === "st-active" && <Spinner />}{t.fReinstate}</button>
                  )}
                </div>
              </section>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <p className="text-sm leading-5 text-(--k-muted)">{t.accessIntro}</p>
              <ul className="overflow-hidden rounded-[14px] border border-(--k-line2)">
                <li className="bg-(--k-bg) px-3.5 py-2 text-[13px] font-semibold text-(--k-muted)">{t.apps}</li>
                {WORK.map(appRow)}
                <li className="bg-(--k-bg) px-3.5 py-2 text-[13px] font-semibold text-(--k-muted)">{t.admin}</li>
                {ADMIN.map(appRow)}
              </ul>
              <p className="text-[13px] leading-[18px] text-(--k-muted)">{t.lvHelp} {t.capNote}</p>
              {nOv > 0 && (
                <button type="button" disabled={pending} aria-busy={pending && which === "reset"} onClick={resetAll} className={`${quiet} w-fit text-(--k-link)`}>
                  {pending && which === "reset" && <Spinner />}{t.resetOv}
                </button>
              )}
            </div>
          )}

          <div aria-live="polite" className="min-h-5 text-sm font-semibold">
            {err ? <span role="alert" className="text-(--k-warn-text)">{err}</span> : <span className="text-(--k-muted)">{pending && which !== "save" && which !== "reset" && !which.startsWith("st-") ? t.saving : note}</span>}
          </div>
        </>
      )}
    </Sheet>
  );
}
