"use client";

import { useState, type ReactNode } from "react";

const focus = "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#00A8FF]";

// Members | Roles & permissions. Both panels are drawn by the server; this only switches which one shows.
export function UsersTabs({ labels, members, roles }: { labels: { members: string; roles: string }; members: ReactNode; roles: ReactNode }) {
  const [tab, setTab] = useState<"members" | "roles">("members");
  const style = (on: boolean) => `h-11 flex-1 rounded-[10px] text-[15px] font-semibold ${focus} ${on ? "bg-(--k-card) text-(--k-text) shadow-sm" : "text-(--k-muted)"}`;
  return (
    <div className="flex flex-col gap-5">
      <div role="group" className="flex gap-1 rounded-xl bg-(--k-line2) p-1">
        <button type="button" aria-pressed={tab === "members"} onClick={() => setTab("members")} className={style(tab === "members")}>{labels.members}</button>
        <button type="button" aria-pressed={tab === "roles"} onClick={() => setTab("roles")} className={style(tab === "roles")}>{labels.roles}</button>
      </div>
      <div hidden={tab !== "members"} className="flex flex-col gap-5">{members}</div>
      <div hidden={tab !== "roles"}>{roles}</div>
    </div>
  );
}
