"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useLocalizeError } from "@/lib/errors-context";
import { useRouter } from "next/navigation";
import { ProgressBar, Spinner } from "@/components/ui";
import { Select } from "@/components/select";
import type { LangId } from "../../../login/strings";
import { createKamiIdInvite, createLinkInvite, renewLink, revokeInvite } from "./actions";
import { fill, plural } from "@/lib/fill";
import type { UsersStrings } from "./users-strings";
import { field, focus } from "@/components/kit/styles";
import { buttonClass } from "@/components/kit/button";
import { Input } from "@/components/kit/field";
import { Sheet, SheetCancel } from "@/components/kit/sheet";

export type RoleOption = { key: string; label: string };


function LinkReady({ lang, t, token, done }: { lang: LangId; t: UsersStrings; token: string; done: () => void }) {
  const [copied, setCopied] = useState(false);
  const url = typeof window === "undefined" ? "" : `${window.location.origin}/join/${token}`;
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); setCopied(true); } catch { setCopied(false); }
  };
  return (
    <>
      <p className="text-[15px] leading-[22px] text-(--k-muted)">{t.linkReadySub}</p>
      <input readOnly value={url} aria-label={t.linkReady} onFocus={(e) => e.currentTarget.select()} className={`${field} text-sm`} />
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={copy} className={`${buttonClass("primary")} flex-1`}>{copied ? t.copied : t.copyLink}</button>
        <button type="button" onClick={done} className={`${buttonClass("secondary")}`}>{t.done}</button>
      </div>
      <span role="status" className="sr-only">{copied ? t.copied : ""}</span>
    </>
  );
}

export type PosOpt = { name: string; department: string };

export function AddUserButton({ lang, t, businessId, roles, departments, positions }: { lang: LangId; t: UsersStrings; businessId: string; roles: RoleOption[]; departments: string[]; positions: PosOpt[] }) {
  const localize = useLocalizeError();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [method, setMethod] = useState<"link" | "id">("link");
  const [name, setName] = useState(""); const [pos, setPos] = useState(""); const [dept, setDept] = useState("");
  const [kamiId, setKamiId] = useState(""); const [role, setRole] = useState(roles.find((r) => r.key === "staff")?.key ?? roles[0]?.key ?? "");
  const [err, setErr] = useState(""); const [token, setToken] = useState(""); const [sent, setSent] = useState(false);
  const [pending, start] = useTransition();

  const reset = () => { setOpen(false); setToken(""); setSent(false); setErr(""); setName(""); setPos(""); setDept(""); setKamiId(""); setMethod("link"); router.refresh(); };

  const deptPositions = positions.filter((p) => p.department === dept).map((p) => p.name);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    if (method === "link") {
      if (!name.trim()) return setErr(t.errName);
      if (departments.length > 0 && !dept) return setErr(t.errDept);
      if (!pos.trim()) return setErr(t.errPos);
      start(async () => {
        const r = await createLinkInvite(businessId, { name, position: pos, department: dept, role });
        if ("token" in r) setToken(r.token); else setErr("error" in r ? localize(r.error) : t.failed);
      });
    } else {
      const id = kamiId.trim().toUpperCase();
      if (!/^[A-Z0-9]{10}$/.test(id)) return setErr(t.errId);
      start(async () => {
        const r = await createKamiIdInvite(businessId, { kamiId: id, role });
        if ("ok" in r) setSent(true); else setErr("error" in r ? localize(r.error) : t.failed);
      });
    }
  };

  const tab = (on: boolean) => `h-11 flex-1 rounded-[10px] text-[15px] font-semibold ${focus} ${on ? "bg-(--k-card) text-(--k-text) shadow-sm" : "text-(--k-muted)"}`;

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={`${buttonClass("primary")} w-full sm:w-auto`}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
        <span>{t.addUser}</span>
      </button>
      {open && (
        <Sheet title={token ? t.linkReady : sent ? t.reqSent : t.addTitle} close={reset} closeLabel={t.close} info={Boolean(token || sent)} busy={pending}>
          {token ? <LinkReady lang={lang} t={t} token={token} done={reset} />
          : sent ? (
            <>
              <p className="text-[15px] leading-[22px] text-(--k-muted)">{t.reqSentSub}</p>
              <button type="button" onClick={reset} className={`${buttonClass("primary")}`}>{t.done}</button>
            </>
          ) : (
            <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
              <div role="group" className="flex gap-1 rounded-xl bg-(--k-line2) p-1">
                <button type="button" aria-pressed={method === "link"} onClick={() => { setMethod("link"); setErr(""); }} className={tab(method === "link")}>{t.mLink}</button>
                <button type="button" aria-pressed={method === "id"} onClick={() => { setMethod("id"); setErr(""); }} className={tab(method === "id")}>{t.mId}</button>
              </div>
              {method === "link" ? (
                <>
                  <label className="flex flex-col gap-1.5 text-sm font-semibold">{t.lblName}
                    <Input value={name} onChange={(e) => setName(e.target.value)} placeholder={t.phName} maxLength={80} />
                  </label>
                  <label className="flex flex-col gap-1.5 text-sm font-semibold">{t.lblDept}
                    <Select value={dept} onChange={(v) => { setDept(v); setPos(""); setErr(""); }} options={[{ value: "", label: departments.length > 0 ? t.chooseDept : t.noDept }, ...departments.map((d) => ({ value: d, label: d }))]} />
                  </label>
                  <label className="flex flex-col gap-1.5 text-sm font-semibold">{t.lblPos}
                    <Select value={pos} onChange={(v) => { setPos(v); setErr(""); }} options={[{ value: "", label: t.choosePos }, ...deptPositions.map((p) => ({ value: p, label: p }))]} />
                    {(dept || departments.length === 0) && deptPositions.length === 0 && <span className="text-[13px] font-normal leading-[18px] text-(--k-muted)">{t.noPositionsHint}</span>}
                  </label>
                </>
              ) : (
                <label className="flex flex-col gap-1.5 text-sm font-semibold">{t.lblId}
                  <Input value={kamiId} onChange={(e) => setKamiId(e.target.value.toUpperCase())} maxLength={10} autoCapitalize="characters" autoComplete="off" spellCheck={false}
                    className="font-mono tracking-widest" />
                  <span className="text-[13px] font-normal leading-5 text-(--k-muted)">{t.idHint}</span>
                </label>
              )}
              <label className="flex flex-col gap-1.5 text-sm font-semibold">{t.lblRole}
                <Select value={role} onChange={setRole} options={roles.map((r) => ({ value: r.key, label: r.label }))} />
              </label>
              {method === "link" && <p className="text-[13px] leading-5 text-(--k-muted)">{t.linkNote}</p>}
              {err && <p role="alert" className="rounded-lg bg-(--k-warn-bg) px-3 py-2 text-sm font-semibold text-(--k-warn-text)">{err}</p>}
              <div className="flex flex-wrap gap-3">
                {pending && <ProgressBar />}
                <button type="submit" disabled={pending} aria-busy={pending} className={`${buttonClass("primary")} flex-1`}>{pending && <Spinner />}{pending ? t.sending : method === "link" ? t.createLink : t.sendReq}</button>
                <SheetCancel label={t.cancel} disabled={pending} className={`${buttonClass("secondary")}`} />
              </div>
            </form>
          )}
        </Sheet>
      )}
    </>
  );
}

export function InviteActions({ lang, t, businessId, invitationId, kind }: { lang: LangId; t: UsersStrings; businessId: string; invitationId: string; kind: "link" | "kami_id" }) {
  const localize = useLocalizeError();
  const router = useRouter();
  const [pending, start] = useTransition();
  const [token, setToken] = useState("");
  const [err, setErr] = useState("");
  const [which, setWhich] = useState<"renew" | "revoke">("revoke");
  const small = `flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold disabled:opacity-60 ${focus}`;
  // Revoke waits a few seconds so it can be undone; leaving the page sends it straight away.
  const [undoing, setUndoing] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const send = () => {
    if (timer.current) { clearTimeout(timer.current); timer.current = null; }
    setErr(""); setWhich("revoke");
    start(async () => { const r = await revokeInvite(businessId, invitationId); setUndoing(false); if ("error" in r) setErr(localize(r.error)); else router.refresh(); });
  };
  const sendRef = useRef(send); sendRef.current = send;
  useEffect(() => () => { if (timer.current) { clearTimeout(timer.current); void revokeInvite(businessId, invitationId); } }, [businessId, invitationId]);
  const startRevoke = () => { setErr(""); setUndoing(true); timer.current = setTimeout(() => sendRef.current(), 5000); };
  const undo = () => { if (timer.current) clearTimeout(timer.current); timer.current = null; setUndoing(false); };

  return (
    <>
      {pending && <ProgressBar />}
      {undoing ? (
        <div className="flex flex-wrap items-center gap-1" role="status">
          <span className="px-3 text-sm font-semibold text-(--k-muted)">{t.revokedMsg}</span>
          {pending ? <Spinner className="text-(--k-muted)" /> : <button type="button" onClick={undo} className={`${small} text-(--k-link)`}>{t.undo}</button>}
        </div>
      ) : (
      <div className="flex flex-wrap items-center">
        {kind === "link" && (
          <button type="button" disabled={pending} className={`${small} text-(--k-link)`}
            aria-busy={pending && which === "renew"}
            onClick={() => { setErr(""); setWhich("renew"); start(async () => { const r = await renewLink(businessId, invitationId); if ("token" in r) setToken(r.token); else setErr("error" in r ? localize(r.error) : t.failed); }); }}>{pending && which === "renew" && <Spinner />}{t.newLink}</button>
        )}
        <button type="button" disabled={pending} className={`${small} text-(--k-warn-text)`}
          aria-busy={pending && which === "revoke"}
          onClick={startRevoke}>{pending && which === "revoke" && <Spinner />}{kind === "kami_id" ? t.cancelReq : t.revoke}</button>
      </div>
      )}
      {err && <p role="alert" className="basis-full text-sm font-semibold text-(--k-warn-text)">{err}</p>}
      {token && (
        <Sheet title={t.linkReady} close={() => { setToken(""); router.refresh(); }} closeLabel={t.close} info>
          <LinkReady lang={lang} t={t} token={token} done={() => { setToken(""); router.refresh(); }} />
        </Sheet>
      )}
    </>
  );
}
