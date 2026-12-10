"use client";

import { useState, type ReactNode } from "react";

const focus = "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#00A8FF]";

export type TabDef = { key: string; label: string; content: ReactNode };

// Members | Roles & permissions | Departments ... All panels are drawn by the server; this only switches which one shows.
export function UsersTabs({ tabs }: { tabs: TabDef[] }) {
  const [tab, setTab] = useState(tabs[0]?.key ?? "");
  const style = (on: boolean) => `h-11 min-w-0 rounded-[10px] px-2 sm:flex-1 max-sm:[&:last-child:nth-child(odd)]:col-span-2 text-[15px] font-semibold ${focus} ${on ? "bg-(--k-card) text-(--k-text) shadow-sm" : "text-(--k-muted)"}`;
  return (
    <div className="flex flex-col gap-5">
      <div role="group" className="grid grid-cols-2 gap-1 rounded-xl bg-(--k-line2) p-1 sm:flex">
        {tabs.map((x) => (
          <button key={x.key} type="button" aria-pressed={tab === x.key} onClick={() => setTab(x.key)} className={style(tab === x.key)}>
            <span className="block truncate">{x.label}</span>
          </button>
        ))}
      </div>
      {tabs.map((x) => (
        <div key={x.key} hidden={tab !== x.key} className="flex flex-col gap-5">{x.content}</div>
      ))}
    </div>
  );
}
