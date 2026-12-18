"use client";

import { PendingLink } from "@/components/pending-link";
import { Spinner } from "@/components/ui";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { SignOutButton } from "@/components/signout-button";
import { appLabel, type AppDef } from "@/lib/apps";
import type { SubPhase } from "@/lib/subscription";
import type { LangId } from "../../login/strings";
import { fill } from "@/lib/fill";
import type { LaunchStrings } from "./launcher-strings";
import { focus } from "@/components/kit/styles";
import { StatusChip } from "@/components/status-chip";

const TONE: Record<SubPhase, [string, string, string]> = {
  trial: ["var(--k-tint)", "var(--k-link)", "#00A8FF"],
  ending: ["var(--k-warn-bg)", "var(--k-warn-text)", "#F59E0B"],
  grace: ["var(--k-grace-bg)", "var(--k-grace-text)", "#F97316"],
  readonly: ["var(--k-ro-bg)", "var(--k-ro-text)", "#94A3B8"],
  paused: ["var(--k-ro-bg)", "var(--k-ro-text)", "#94A3B8"],
  paid: ["var(--k-ok-bg)", "var(--k-ok-text)", "#22C55E"],
};

function Icon({ d, size = 24 }: { d: string; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
}
const iconBox = (p: number) => ({ background: `var(--k-app${p}-bg)`, color: `var(--k-app${p}-fg)` });

export type LauncherData = {
  businessId: string; userId: string; businessName: string; roleText: string; isOwner: boolean;
  phase: SubPhase; daysLeft: number; apps: AppDef[]; appText: Record<string, string>;
};

export function LauncherView({ lang, t, data }: { lang: LangId; t: LaunchStrings; data: LauncherData }) {
  // Phone layout (2 columns, 3 columns or list), remembered for this person on this device.
  type View = "2" | "3" | "list";
  const [view, setView] = useState<View>("3");
  const [ready, setReady] = useState(false);   // the saved layout is read after the first paint; hide the grid on phones until then so it does not jump
  const storeKey = `kami-apps-view-${data.userId}`;
  useEffect(() => {
    try { const v = localStorage.getItem(storeKey); if (v === "2" || v === "3" || v === "list") setView(v); } catch { /* storage blocked: keep the default */ }
    setReady(true);
  }, [storeKey]);
  // Pinned apps: kept for this person in this business on this device.
  const [pins, setPins] = useState<string[]>([]);
  const pinKey = `kami-apps-pins-${data.userId}-${data.businessId}`;
  useEffect(() => {
    try { const v = JSON.parse(localStorage.getItem(pinKey) ?? "[]"); if (Array.isArray(v)) setPins(v.filter((k): k is string => typeof k === "string")); } catch { /* storage blocked or bad data: no pins */ }
  }, [pinKey]);
  const togglePin = (key: string) => setPins((cur) => {
    const next = cur.includes(key) ? cur.filter((k) => k !== key) : [...cur, key];
    try { localStorage.setItem(pinKey, JSON.stringify(next)); } catch { /* ignore */ }
    return next;
  });
  const pick = (v: View) => { setView(v); try { localStorage.setItem(storeKey, v); } catch { /* ignore */ } };
  // One tap locks the whole page: every other link and button is blocked and dimmed until the next page opens.
  const pathname = usePathname();
  const [busy, setBusy] = useState(false);
  useEffect(() => setBusy(false), [pathname]);
  useEffect(() => {
    if (!busy) return;
    const id = setTimeout(() => setBusy(false), 20000);   // safety net if the network drops
    return () => clearTimeout(id);
  }, [busy]);
  function lockOnTap(e: React.MouseEvent<HTMLElement>) {
    const el = (e.target as HTMLElement).closest("a[href], button");
    if (!el || !e.currentTarget.contains(el)) return;
    if (busy) { e.preventDefault(); e.stopPropagation(); return; }
    const isNav = el.tagName === "A" || (el as HTMLButtonElement).type === "submit";
    if (isNav && e.button === 0 && !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) {
      if (el.tagName === "A" && new URL((el as HTMLAnchorElement).href, location.href).pathname === location.pathname) return;
      setBusy(true);
    }
  }
  // This page is the base of the app: the browser's Back button stays here.
  useEffect(() => {
    history.pushState(history.state, "", location.href);
    const stay = () => history.pushState(history.state, "", location.href);
    window.addEventListener("popstate", stay);
    return () => window.removeEventListener("popstate", stay);
  }, []);
  const { phase } = data;
  const tone = TONE[phase];
  const viewOnly = phase === "readonly" || phase === "paused";
  const nameOf = (a: AppDef) => appLabel(a, data.appText);
  const shown = data.apps;
  const work = shown.filter((a) => a.group === "work").sort((a, b) => Number(b.key === "sales") - Number(a.key === "sales"));   // Sales leads: it is the big tile
  // All business management (users, settings, subscription) sits behind one tile.
  const manageApp: AppDef = { key: "manage", status: "published", group: "admin", palette: 2, icon: "M3 7h18v13H3z M8 7V4h8v3 M3 13h18" };
  const pinnedApps = pins.map((k) => work.find((a) => a.key === k)).filter((a): a is AppDef => !!a && a.status !== "future");
  const showManage = data.apps.some((a) => a.group === "admin");

  const chipText = fill(t.chips[phase], { n: data.daysLeft });

  // Wide layout: Sales is the big 2x2 tile and the others fill the cells beside it with no gaps.
  const hasBig = work[0]?.key === "sales" && work.length > 1;
  const rest = hasBig ? work.length - 1 : work.length;
  const spanOf = (i: number) => {   // i = position among the small tiles
    if (hasBig) {
      if (rest === 1) return "md:col-span-2 md:row-span-2";
      if (rest === 2) return "md:col-span-2";
      if (rest === 3 && i === 2) return "md:col-span-2";
    } else if (rest <= 3) return "md:col-span-2";
    return "";
  };
  const tile = (a: AppDef, showViewOnly: boolean, index = 0, href = `/b/${data.businessId}/${a.key}`, label?: [string, string]) => {
    const big = hasBig && index === 0;
    const box = (inner: React.ReactNode) => (
      <span aria-hidden="true" style={iconBox(a.palette)} className={`flex shrink-0 items-center justify-center rounded-[16px] ${big ? "h-12 w-12 md:h-16 md:w-16 md:rounded-[20px]" : "h-12 w-12"}`}>{inner}</span>
    );
    const listRow = view === "list";
    const rowStyle = listRow;
    const future = a.status === "future" && a.key !== "manage";
    const pinnable = a.group === "work" && !future;
    const pinned = pins.includes(a.key);
    const chip = a.key === "manage" ? null : <StatusChip status={a.status} label={t.st[a.status]} />;
    const body = (
      <>
        <span className={`flex min-w-0 flex-col gap-0.5 ${big ? "md:items-start" : "md:items-center"} ${rowStyle ? "" : "items-center"}`}>
          <span className={`font-bold ${big ? "text-lg md:text-[22px]" : "text-[15px]"}`}>{(label ?? nameOf(a))[0]}</span>
          <span className={`leading-[18px] text-(--k-muted) ${big ? "text-sm md:text-[15px]" : "text-[13px]"} ${rowStyle || view === "2" ? "" : "max-md:hidden"}`}>{(label ?? nameOf(a))[1]}</span>
        </span>
        {chip}
        {showViewOnly && !future && <span className="rounded-full bg-(--k-ro-bg) px-2 py-0.5 text-xs font-semibold text-(--k-ro-text)">{t.viewOnly}</span>}
      </>
    );
    const shape = `flex flex-1 rounded-[18px] border border-(--k-line2) bg-(--k-card) ${big ? "md:min-h-[280px] md:flex-col md:items-start md:justify-between md:p-[22px] md:text-left" : "md:min-h-[132px] md:flex-col md:items-center md:justify-center md:gap-2.5 md:p-3.5 md:text-center"} ${rowStyle ? `${listRow ? "min-h-14 p-2.5" : "min-h-[84px] p-4"} flex-row items-center gap-3.5 text-left` : "min-h-24 flex-col items-center justify-center gap-2 p-3 text-center"}`;
    const cell = `flex ${big ? "md:col-span-2 md:col-start-1 md:row-span-2" : label ? "" : spanOf(hasBig ? index - 1 : index)}`;
    if (future) {
      // Future apps are shown but cannot be opened.
      return (
        <li key={a.key} className={cell}>
          <div aria-disabled="true" className={`${shape} cursor-not-allowed border-dashed opacity-70`}>
            {box(<Icon d={a.icon} size={big ? 28 : 24} />)}
            {body}
          </div>
        </li>
      );
    }
    return (
      <li key={a.key} className={`relative ${cell}`}>
        <PendingLink href={href} status={t.opening}
          icon={box(<Icon d={a.icon} size={big ? 28 : 24} />)} pendingIcon={box(<Spinner />)}
          className={`kami-card ${shape} ${listRow && pinnable ? "pr-12" : ""} ${focus}`}>
          {body}
        </PendingLink>
        {pinnable && (
          <button type="button" onClick={() => togglePin(a.key)} aria-pressed={pinned} aria-label={fill(pinned ? t.unpin : t.pin, { name: nameOf(a)[0] })} title={fill(pinned ? t.unpin : t.pin, { name: nameOf(a)[0] })}
            className={`absolute flex h-9 w-9 items-center justify-center rounded-full hover:bg-(--k-hover) ${listRow ? "right-2 top-1/2 -translate-y-1/2" : "right-1.5 top-1.5"} ${pinned ? "text-[#F59E0B]" : "text-(--k-muted)"} ${focus}`}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill={pinned ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" /></svg>
          </button>
        )}
      </li>
    );
  };

  const footBtn = "flex min-h-12 items-center justify-center gap-2.5 rounded-[14px] border bg-(--k-card) px-5 text-[15px] font-semibold hover:bg-(--k-hover)";

  return (
    <div onClickCapture={lockOnTap} data-busy={busy || undefined} className={`kami-enter flex flex-col gap-6 md:gap-8 ${busy ? "[&_a:not([data-pending])]:pointer-events-none [&_a:not([data-pending])]:opacity-50 [&_button:not([aria-busy=true])]:pointer-events-none [&_button:not([aria-busy=true])]:opacity-50" : ""}`}>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <div className="flex min-w-0 items-center gap-3.5">
          <div className="flex min-w-0 flex-col gap-0.5">
            <h1 className="text-2xl font-bold leading-8 md:text-[30px] md:leading-9">{t.title}</h1>
            <p className="truncate text-[15px] text-(--k-muted)">{data.roleText} · {data.businessName}</p>
          </div>
        </div>
        <PendingLink href={`/b/${data.businessId}/subscription`} status={t.opening} iconAt="end" icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>}
          style={{ background: tone[0], color: tone[1] }} className={`flex min-h-11 items-center gap-2 rounded-full px-3.5 text-sm font-semibold ${focus}`}>
          <span aria-hidden="true" style={{ background: tone[2] }} className="h-2 w-2 rounded-full" />
          <span>{chipText}</span>
        </PendingLink>
      </div>


      {work.length === 0 && !showManage ? (
        <div role="status" className="flex flex-col items-center gap-1 py-8 text-center">
          <span className="text-base font-bold">{t.noApps}</span>
          <span className="text-sm text-(--k-muted)">{t.noAppsSub}</span>
        </div>
      ) : (
        <>
        {pinnedApps.length > 0 && (
          <section aria-labelledby="pin-h" className="flex flex-col gap-3">
            <h2 id="pin-h" className="text-[17px] font-bold">{t.pinned}</h2>
            <ul className="flex flex-wrap gap-2.5">
              {pinnedApps.map((a) => {
                const box = (inner: React.ReactNode) => <span aria-hidden="true" style={iconBox(a.palette)} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full">{inner}</span>;
                return (
                  <li key={a.key}>
                    <PendingLink href={`/b/${data.businessId}/${a.key}`} status={t.opening} icon={box(<Icon d={a.icon} size={18} />)} pendingIcon={box(<Spinner />)}
                      className={`kami-card flex min-h-12 items-center gap-2.5 rounded-full border border-(--k-line2) bg-(--k-card) py-1.5 pl-1.5 pr-4 text-[15px] font-semibold ${focus}`}>
                      <span>{nameOf(a)[0]}</span>
                    </PendingLink>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
        <section aria-labelledby="apps-h" className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <h2 id="apps-h" className="text-[17px] font-bold">{t.yourApps}</h2>
            <div role="group" aria-label={t.layout} className="flex gap-0.5 rounded-xl border border-(--k-line2) bg-(--k-card) p-0.5 md:hidden">
              {([["2", t.cols2, "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"], ["3", t.cols3, "M3 4h5v5H3zM9.5 4h5v5h-5zM16 4h5v5h-5zM3 11h5v5H3zM9.5 11h5v5h-5zM16 11h5v5h-5z"], ["list", t.list, "M4 6h16M4 12h16M4 18h16"]] as const).map(([v, label, d]) => (
                <button key={v} type="button" onClick={() => pick(v)} aria-pressed={view === v} aria-label={label} title={label}
                  className={`flex h-9 w-9 items-center justify-center rounded-[10px] ${view === v ? "bg-(--k-tint) text-(--k-link)" : "text-(--k-muted)"} ${focus}`}><Icon d={d} size={18} /></button>
              ))}
            </div>
          </div>
          <ul className={`grid grid-flow-dense gap-3 md:grid-cols-4 md:gap-4 ${ready ? "" : "max-md:invisible"} ${view === "3" ? "grid-cols-3" : view === "2" ? "grid-cols-2" : "grid-cols-1"}`}>
            {work.map((a, i) => tile(a, viewOnly, i))}
          </ul>
          <div role="group" aria-label={t.statusGuide} className="grid gap-2.5 rounded-[14px] border border-(--k-line2) bg-(--k-card) px-4 py-3.5 md:grid-cols-4 md:gap-x-5">
            {(["published", "preview", "beta", "future"] as const).map((k) => (
              <div key={k} className="flex flex-row items-center gap-2.5 md:flex-col md:items-start md:gap-1.5">
                <StatusChip status={k} label={t.st[k]} />
                <span className="text-[13px] leading-[18px] text-(--k-muted)">{t.stHelp[k]}</span>
              </div>
            ))}
          </div>
          {showManage && <ul className={`grid grid-flow-dense gap-3 md:grid-cols-4 md:gap-4 ${ready ? "" : "max-md:invisible"} ${view === "3" ? "grid-cols-3" : view === "2" ? "grid-cols-2" : "grid-cols-1"} mt-1 md:mt-2`}>{tile(manageApp, false, 1, `/b/${data.businessId}/manage`, [t.manage, t.manageSub])}</ul>}
        </section>
        </>
      )}

      <div className="flex flex-col gap-3 border-t border-(--k-line2) pt-5 md:flex-row md:justify-between">
        <PendingLink href="/" status={t.opening}
          icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 21V5l8-2v18M12 9h8v12M4 21h16M8 8h1M8 12h1M8 16h1M16 13h1M16 17h1" /></svg>}
          className={`${footBtn} border-(--k-line2) ${focus}`}>{t.chooseBiz}</PendingLink>
        <SignOutButton label={t.signOut} formClassName="flex" className={`${footBtn} flex-1 border-(--k-danger) text-(--k-danger) ${focus}`} />
      </div>
    </div>
  );
}
