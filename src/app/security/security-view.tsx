"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PendingLink } from "@/components/pending-link";
import { LiveStatus, ProgressBar, Spinner } from "@/components/ui";
import { createClient } from "@/lib/supabase/client";
import { FacebookLogo, GoogleLogo, TelegramLogo } from "../login/provider-logos";
import type { LangId } from "../login/strings";
import type { SecurityStrings } from "./security-strings";

const focus = "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#00A8FF]";
const field = `h-12 w-full rounded-xl border border-(--k-field) bg-(--k-card) px-3 text-base text-(--k-text) ${focus}`;

export function SecurityView({ lang, t, google, hasPassword }: { lang: LangId; t: SecurityStrings; google: string | boolean; hasPassword: boolean }) {
  const router = useRouter();
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [show, setShow] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function save() {
    if (saving) return;
    setMsg(null);
    if (pw.length < 8) return setMsg({ ok: false, text: t.short });
    if (pw !== pw2) return setMsg({ ok: false, text: t.mismatch });
    setSaving(true);
    const { error } = await createClient().auth.updateUser({ password: pw });
    setSaving(false);
    if (error) {
      const code = (error as { code?: string }).code ?? "";
      const text = code === "same_password" ? t.same : code === "weak_password" ? t.weak : code === "reauthentication_needed" ? t.relogin : t.failed;
      return setMsg({ ok: false, text });
    }
    setPw(""); setPw2("");
    setMsg({ ok: true, text: t.saved });
    router.refresh();
  }

  const card = "flex flex-col gap-3 rounded-2xl border border-(--k-line) bg-(--k-card) p-4 md:p-6";
  const row = "flex min-h-14 items-center gap-3 rounded-xl border border-(--k-line2) px-3.5 py-2";
  const chip = "inline-flex h-[22px] items-center rounded-full px-2 text-xs font-semibold";
  const phoneIcon = <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="7" y="2" width="10" height="20" rx="2.5" /><path d="M11 18h2" /></svg>;
  const soon = (icon: React.ReactNode, name: string) => (
    <li className={`${row} opacity-80`}>
      <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center text-(--k-muted)">{icon}</span>
      <span className="flex-1 text-[15px] font-semibold">{name}</span>
      <span className={`${chip} bg-(--k-ro-bg) text-(--k-ro-text)`}>{t.soon}</span>
    </li>
  );

  return (
    <div className="kami-enter flex flex-col gap-5">
      {saving && <ProgressBar />}
      <LiveStatus>{saving ? t.working : msg?.text ?? ""}</LiveStatus>
      <PendingLink href="/" status={t.opening} icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>}
        className={`flex min-h-11 w-fit items-center gap-1 rounded-lg text-[15px] font-semibold text-(--k-link) ${focus}`}>
        <span>{t.back}</span>
      </PendingLink>
      <div className="flex flex-col gap-1">
        <h1 className="text-[26px] font-bold leading-[34px]">{t.title}</h1>
        <p className="text-[15px] text-(--k-muted)">{t.sub}</p>
      </div>

      <section className={card} aria-labelledby="sec-methods">
        <div className="flex flex-col gap-1">
          <h2 id="sec-methods" className="text-lg font-bold">{t.methods}</h2>
          <p className="text-sm text-(--k-muted)">{t.methodsSub}</p>
        </div>
        <ul className="flex flex-col gap-2">
          <li className={row}>
            <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center"><GoogleLogo /></span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-[15px] font-semibold">{t.google}</span>
              {typeof google === "string" && google && <span className="truncate text-[13px] text-(--k-muted)">{google}</span>}
            </span>
            {google ? <span className={`${chip} bg-(--k-ok-bg) text-(--k-ok-text)`}>{t.connected}</span> : <span className={`${chip} bg-(--k-ro-bg) text-(--k-ro-text)`}>{t.soon}</span>}
          </li>
          {soon(<FacebookLogo />, t.facebook)}
          {soon(<TelegramLogo />, t.telegram)}
          {soon(phoneIcon, t.phone)}
        </ul>
      </section>

      <section className={card} aria-labelledby="sec-pw">
        <div className="flex flex-col gap-1">
          <h2 id="sec-pw" className="text-lg font-bold">{hasPassword ? t.changeTitle : t.setTitle}</h2>
          <p className="text-sm text-(--k-muted)">{hasPassword ? t.hasPw : t.noPw} {t.passwordSub}</p>
        </div>
        <label className="flex flex-col gap-1.5 text-sm font-semibold">{t.newPw}
          <span className="flex gap-2">
            <input type={show ? "text" : "password"} value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" maxLength={72} className={`${field} font-normal`} />
            <button type="button" onClick={() => setShow(!show)} aria-pressed={show} className={`h-12 shrink-0 rounded-xl px-3 text-sm font-semibold text-(--k-link) hover:bg-(--k-hover) ${focus}`}>{show ? t.hide : t.show}</button>
          </span>
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-semibold">{t.confirmPw}
          <input type={show ? "text" : "password"} value={pw2} onChange={(e) => setPw2(e.target.value)} autoComplete="new-password" maxLength={72} className={`${field} font-normal`} />
        </label>
        {msg && <p role={msg.ok ? "status" : "alert"} className={`rounded-lg px-3 py-2 text-sm font-semibold ${msg.ok ? "bg-(--k-ok-bg) text-(--k-ok-text)" : "bg-(--k-warn-bg) text-(--k-warn-text)"}`}>{msg.text}</p>}
        <button type="button" onClick={save} disabled={saving} aria-busy={saving}
          className={`flex h-12 items-center justify-center gap-2 rounded-xl bg-(--k-btn) px-5 text-base font-semibold text-(--k-btn-text) disabled:opacity-70 md:w-fit ${focus}`}>
          {saving && <Spinner />}{hasPassword ? t.changeBtn : t.setBtn}
        </button>
      </section>
    </div>
  );
}
