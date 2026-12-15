"use client";

import { useState, useTransition } from "react";
import { useLocalizeError } from "@/lib/errors-context";
import { useRouter } from "next/navigation";
import { PendingLink } from "@/components/pending-link";
import { Select } from "@/components/select";
import { LiveStatus, ProgressBar, Spinner } from "@/components/ui";
import type { LangId } from "../login/strings";
import { saveProfile } from "./actions";
import { fill } from "@/lib/fill";
import type { ProfileStrings } from "./profile-strings";

const focus = "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#00A8FF]";
const field = `h-12 w-full rounded-xl border border-(--k-field) bg-(--k-card) px-3 text-base text-(--k-text) ${focus}`;

export type ProfileData = {
  name: string; gender: string; dob: string; dobVisible: boolean;
  e1Name: string; e1Rel: string; e1Phone: string; e2Name: string; e2Rel: string; e2Phone: string;
};

export function ProfileView({ lang, t, data }: { lang: LangId; t: ProfileStrings; data: ProfileData }) {
  const localize = useLocalizeError();
  const router = useRouter();
  const [saving, startSave] = useTransition();
  const [name, setName] = useState(data.name);
  const [gender, setGender] = useState(data.gender);
  const [y, setY] = useState(data.dob.slice(0, 4));
  const [m, setM] = useState(data.dob ? String(Number(data.dob.slice(5, 7))) : "");
  const [d, setD] = useState(data.dob ? String(Number(data.dob.slice(8, 10))) : "");
  const [dobVisible, setDobVisible] = useState(data.dobVisible);
  const [c, setC] = useState([{ name: data.e1Name, rel: data.e1Rel, phone: data.e1Phone }, { name: data.e2Name, rel: data.e2Rel, phone: data.e2Phone }]);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const thisYear = new Date().getFullYear();
  const years = [{ value: "", label: t.year }, ...Array.from({ length: thisYear - 1900 + 1 }, (_, i) => String(thisYear - i)).map((v) => ({ value: v, label: v }))];
  const months = [{ value: "", label: t.month }, ...t.months.map((l, i) => ({ value: String(i + 1), label: l }))];
  const days = [{ value: "", label: t.day }, ...Array.from({ length: 31 }, (_, i) => ({ value: String(i + 1), label: String(i + 1) }))];
  const relOptions = [{ value: "", label: t.relPh }, ...Object.entries(t.rels).map(([value, label]) => ({ value, label }))];
  const genderOptions = [{ value: "", label: t.genderPh }, ...Object.entries(t.genders).map(([value, label]) => ({ value, label }))];
  const setContact = (i: number, patch: Partial<{ name: string; rel: string; phone: string }>) => setC((cur) => cur.map((x, j) => (j === i ? { ...x, ...patch } : x)));

  function save() {
    if (saving) return;
    setMsg(null);
    if (!name.trim()) return setMsg({ ok: false, text: t.needName });
    const anyDob = y || m || d;
    let dob = "";
    if (anyDob) {
      const yy = Number(y), mm = Number(m), dd = Number(d);
      const real = y && m && d && new Date(Date.UTC(yy, mm - 1, dd)).getUTCDate() === dd && new Date(Date.UTC(yy, mm - 1, dd)) <= new Date();
      if (!real) return setMsg({ ok: false, text: t.badDob });
      dob = `${y}-${String(mm).padStart(2, "0")}-${String(dd).padStart(2, "0")}`;
    }
    if (c.some((x) => new Set([!!x.name.trim(), !!x.rel, !!x.phone.trim()]).size > 1)) return setMsg({ ok: false, text: t.needBoth });
    if (c.some((x) => x.phone.trim() && !/^\+?[0-9][0-9 ()-]{5,19}$/.test(x.phone.trim()))) return setMsg({ ok: false, text: t.badPhone });
    startSave(async () => {
      const r = await saveProfile({ name, gender, dob, dobVisible, e1Name: c[0].name, e1Rel: c[0].rel, e1Phone: c[0].phone, e2Name: c[1].name, e2Rel: c[1].rel, e2Phone: c[1].phone });
      if ("error" in r) { setMsg({ ok: false, text: localize(r.error) }); return; }
      setMsg({ ok: true, text: t.saved });
      router.refresh();
    });
  }

  const label = "flex flex-col gap-1.5 text-sm font-semibold";
  const card = "flex flex-col gap-4 rounded-2xl border border-(--k-line) bg-(--k-card) p-4 md:p-6";

  return (
    <div className="kami-enter flex flex-col gap-5">
      {saving && <ProgressBar />}
      <LiveStatus>{saving ? t.saving : msg?.text ?? ""}</LiveStatus>
      <PendingLink href="/" status={t.opening} icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>}
        className={`flex min-h-11 w-fit items-center gap-1 rounded-lg text-[15px] font-semibold text-(--k-link) ${focus}`}>
        <span>{t.back}</span>
      </PendingLink>
      <div className="flex flex-col gap-1">
        <h1 className="text-[26px] font-bold leading-[34px]">{t.title}</h1>
        <p className="text-[15px] text-(--k-muted)">{t.sub}</p>
      </div>

      <section className={card} aria-labelledby="p-about">
        <h2 id="p-about" className="text-lg font-bold">{t.about}</h2>
        <label className={label}>{t.name}
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} placeholder={t.namePh} autoComplete="name" className={`${field} font-normal`} />
        </label>
        <div className={label}>{t.gender}
          <Select ariaLabel={t.gender} value={gender} onChange={setGender} options={genderOptions} />
        </div>
        <fieldset className="flex flex-col gap-1.5">
          <legend className="mb-1.5 text-sm font-semibold">{t.dob}</legend>
          <div className="grid grid-cols-[1fr_1.6fr_1.2fr] gap-2">
            <Select ariaLabel={t.day} value={d} onChange={setD} options={days} />
            <Select ariaLabel={t.month} value={m} onChange={setM} options={months} />
            <Select ariaLabel={t.year} value={y} onChange={setY} options={years} />
          </div>
          {(y || m || d) && (
            <button type="button" onClick={() => { setY(""); setM(""); setD(""); }} className={`h-9 w-fit rounded-lg text-[13px] font-semibold text-(--k-link) ${focus}`}>{t.clear}</button>
          )}
        </fieldset>
        <div className="flex items-center gap-3">
          <div className="flex flex-1 flex-col">
            <span id="dob-vis" className="text-[15px] font-semibold">{t.showDob}</span>
            <span className="text-[13px] text-(--k-muted)">{t.showDobHint}</span>
          </div>
          <button type="button" role="switch" aria-checked={dobVisible} aria-labelledby="dob-vis" onClick={() => setDobVisible(!dobVisible)}
            className={`flex h-8 w-[58px] shrink-0 items-center rounded-full p-[3px] ${dobVisible ? "bg-[#00A8FF]" : "bg-(--k-field)"} ${focus}`}>
            <span className={`h-[26px] w-[26px] rounded-full bg-white shadow-[0_1px_3px_rgba(15,42,68,0.3)] ${dobVisible ? "ml-[26px]" : ""}`} />
          </button>
        </div>
      </section>

      <section className={card} aria-labelledby="p-emg">
        <div className="flex flex-col gap-1">
          <h2 id="p-emg" className="text-lg font-bold">{t.emergency}</h2>
          <p className="text-sm text-(--k-muted)">{t.emergencySub}</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {c.map((x, i) => (
            <div key={i} className="flex flex-col gap-3 rounded-xl border border-(--k-line2) p-3.5">
              <span className="text-sm font-bold text-(--k-muted)">{fill(t.contact, { n: i + 1 })}</span>
              <label className={label}>{t.cName}
                <input value={x.name} onChange={(e) => setContact(i, { name: e.target.value })} maxLength={80} placeholder={t.cNamePh} autoComplete="off" className={`${field} font-normal`} />
              </label>
              <label className={label}>{t.cPhone}
                <input type="tel" inputMode="tel" value={x.phone} onChange={(e) => setContact(i, { phone: e.target.value })} maxLength={20} placeholder={t.cPhonePh} autoComplete="off" className={`${field} font-normal`} />
              </label>
              <div className={label}>{t.cRel}
                <Select ariaLabel={`${fill(t.contact, { n: i + 1 })} · ${t.cRel}`} value={x.rel} onChange={(v) => setContact(i, { rel: v })} options={relOptions} />
              </div>
            </div>
          ))}
        </div>
      </section>

      {msg && <p role={msg.ok ? "status" : "alert"} className={`rounded-lg px-3 py-2 text-sm font-semibold ${msg.ok ? "bg-(--k-ok-bg) text-(--k-ok-text)" : "bg-(--k-warn-bg) text-(--k-warn-text)"}`}>{msg.text}</p>}
      <button type="button" onClick={save} disabled={saving} aria-busy={saving}
        className={`flex h-12 items-center justify-center gap-2 rounded-xl bg-(--k-btn) px-5 text-base font-semibold text-(--k-btn-text) disabled:opacity-70 md:w-fit ${focus}`}>
        {saving && <Spinner />}{t.save}
      </button>
    </div>
  );
}
