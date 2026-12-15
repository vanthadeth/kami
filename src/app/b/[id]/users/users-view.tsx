import { PendingLink } from "@/components/pending-link";
import { dateLocale } from "@/lib/locale";
import type { ReactNode } from "react";
import { initials, logoColor } from "../../../home-strings";
import type { LangId } from "../../../login/strings";
import { AddUserButton, InviteActions, type RoleOption } from "./invite-ui";
import { ManageButton } from "./manage-member";
import { RolesPanel, type RoleData, type Row } from "./roles-panel";
import type { ListItem } from "./named-list-panel";
import { OrgTree, type PositionItem } from "./position-tree";
import { UsersTabs } from "./users-tabs";
import { fill, plural } from "@/lib/fill";
import type { UsersStrings } from "./users-strings";

export type MemberRow = {
  userId: string; name: string; jobTitle: string; department: string; role: string; status: string;
  lastSignIn: string | null; overrides: number; isYou: boolean; reason: string; ov: Record<string, Row>;
};
export type InviteRow = {
  id: string; kind: "link" | "kami_id"; kamiId: string; name: string; jobTitle: string; department: string;
  role: string; expiresAt: string | null;
};

const pill = "inline-flex h-6 items-center rounded-full px-2.5 text-xs font-semibold";
const rolePill: Record<string, string> = {
  owner: "bg-(--k-btn) text-(--k-btn-text)", manager: "bg-(--k-tint) text-(--k-link)",
};
const statusPill: Record<string, string> = {
  active: "bg-(--k-ok-bg) text-(--k-ok-text)", suspended: "bg-(--k-warn-bg) text-(--k-warn-text)", discharged: "bg-(--k-ro-bg) text-(--k-ro-text)",
};

export function UsersView({
  lang, t, theme, header, businessId, members, invites, roleOptions, rolesData, departments, positions,
}: { lang: LangId; t: UsersStrings; theme: "light" | "dark"; header: ReactNode; businessId: string; members: MemberRow[]; invites: InviteRow[]; roleOptions: RoleOption[]; rolesData: RoleData[]; departments: ListItem[]; positions: PositionItem[] }) {
  const posOpts = positions.map((p) => ({ name: p.name, department: departments.find((d) => d.id === p.departmentId)?.name ?? "" }));
  const levelOf = (title: string) => positions.find((p) => p.name.toLowerCase() === title.toLowerCase())?.level;
  const now = Date.now();
  const fmt = (iso: string) => new Date(iso).toLocaleDateString(dateLocale(lang), { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Phnom_Penh" });
  const roleName = (r: string) => t.roles[r] ?? r.charAt(0).toUpperCase() + r.slice(1).replace(/_/g, " ");
  const sub = (job: string, dept: string) => [job, dept].filter(Boolean).join(" · ");

  return (
    <main data-theme={theme} lang={lang} className="flex min-h-dvh flex-col bg-(--k-bg) text-(--k-text)">
      {header}
      <div className="mx-auto flex w-full max-w-[960px] flex-1 flex-col gap-5 px-4 pb-12 pt-6 md:px-10">
        <PendingLink href={`/b/${businessId}/manage`} status={t.opening} icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>} className="flex min-h-11 w-fit items-center gap-1 rounded-lg text-[15px] font-semibold text-(--k-link) focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#00A8FF]">
          <span>{t.backManage}</span>
        </PendingLink>

        <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
          <div className="flex min-w-48 flex-1 flex-col gap-1">
            <h1 className="text-2xl font-bold leading-8">{t.title}</h1>
            <p className="text-[15px] leading-[22px] text-(--k-muted)">{fill(plural(members.length, t.count_one, t.count), { m: members.length }) + (invites.length > 0 ? fill(t.countPending, { i: invites.length }) : "")}</p>
          </div>
          <AddUserButton lang={lang} t={t} businessId={businessId} roles={roleOptions} departments={departments.map((d) => d.name)} positions={posOpts} />
        </div>
        <p className="rounded-xl bg-(--k-tint) px-4 py-3 text-sm leading-5 text-(--k-text)">{t.viewOnlyNote}</p>

        <UsersTabs tabs={[
          { key: "members", label: t.tabMembers, content: <>
        <section aria-labelledby="members-h" className="flex flex-col gap-2">
          <h2 id="members-h" className="text-base font-bold">{t.members}</h2>
          <ul className="overflow-hidden rounded-[18px] bg-(--k-card) shadow-[0_1px_2px_rgba(15,42,68,0.06)]">
            {members.map((m, i) => (
              <li key={m.userId} className={`flex items-start gap-3 px-4 py-3.5 ${i > 0 ? "border-t border-(--k-line2)" : ""}`}>
                <span aria-hidden="true" style={{ background: logoColor(m.name || m.userId) }} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[15px] font-bold text-[#0B1F33]">{initials(m.name) || "?"}</span>
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <div className="flex flex-col">
                    <span className="flex flex-wrap items-center gap-2 text-base font-semibold leading-6">
                      <span className={`break-words ${m.status === "active" ? "" : "text-(--k-muted)"}`}>{m.name || "—"}</span>
                      {m.isYou && <span className={`${pill} bg-(--k-line2) text-(--k-muted)`}>{t.you}</span>}
                    </span>
                    {sub(m.jobTitle, m.department) && <span className="text-sm leading-5 text-(--k-muted)">{sub(m.jobTitle, m.department)}</span>}
                    <span className="text-xs leading-5 text-(--k-muted)">{m.lastSignIn ? fill(t.signedIn, { d: fmt(m.lastSignIn) }) : t.never}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`${pill} ${rolePill[m.role] ?? "bg-(--k-line2) text-(--k-text)"}`}>{roleName(m.role)}</span>
                    <span className={`${pill} ${statusPill[m.status] ?? ""}`}>{t.status[m.status] ?? m.status}</span>
                    {levelOf(m.jobTitle) !== undefined && <span className={`${pill} border border-(--k-line) text-(--k-text)`}>{`L${levelOf(m.jobTitle)} · ${t.tree.levels[levelOf(m.jobTitle) as number]}`}</span>}
                    {m.overrides > 0 && <span className={`${pill} bg-(--k-grace-bg) text-(--k-grace-text)`}>{fill(plural(m.overrides, t.overrides_one, t.overrides), { n: m.overrides })}</span>}
                  </div>
                </div>
                {!m.isYou && (
                  <ManageButton lang={lang} t={t} businessId={businessId} member={m} roles={roleOptions} departments={departments.map((d) => d.name)} positions={posOpts}
                    basePerms={rolesData.find((r) => r.key === m.role)?.perms ?? {}} />
                )}
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="pending-h" className="flex flex-col gap-2">
          <h2 id="pending-h" className="text-base font-bold">{t.pendingTitle}</h2>
          {invites.length === 0 ? (
            <p className="rounded-[18px] border border-dashed border-(--k-field) px-4 py-6 text-center text-sm text-(--k-muted)">{t.emptyPending}</p>
          ) : (
            <ul className="overflow-hidden rounded-[18px] bg-(--k-card) shadow-[0_1px_2px_rgba(15,42,68,0.06)]">
              {invites.map((i, n) => {
                const expired = i.kind === "link" && !!i.expiresAt && new Date(i.expiresAt).getTime() < now;
                const left = i.expiresAt ? Math.max(1, Math.ceil((new Date(i.expiresAt).getTime() - now) / 86400000)) : 0;
                return (
                  <li key={i.id} className={`flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3.5 ${n > 0 ? "border-t border-(--k-line2)" : ""}`}>
                    <div className="flex min-w-[10rem] flex-1 flex-col">
                      <span className="text-base font-semibold leading-6">{i.kind === "kami_id" ? `KAMI ID ${i.kamiId}` : i.name || t.viaLink}</span>
                      <span className="text-sm leading-5 text-(--k-muted)">{[i.kind === "kami_id" ? t.viaId : t.viaLink, sub(i.jobTitle, i.department)].filter(Boolean).join(" · ")}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`${pill} ${rolePill[i.role] ?? "bg-(--k-line2) text-(--k-text)"}`}>{roleName(i.role)}</span>
                      <span className={`${pill} ${expired ? "bg-(--k-warn-bg) text-(--k-warn-text)" : "bg-(--k-tint) text-(--k-link)"}`}>
                        {i.kind === "kami_id" ? t.waiting : expired ? t.expired : fill(plural(left, t.linkLeft_one, t.linkLeft), { n: left })}
                      </span>
                    </div>
                    <InviteActions lang={lang} t={t} businessId={businessId} invitationId={i.id} kind={i.kind} />
                  </li>
                );
              })}
            </ul>
          )}
        </section>
          </> },
          { key: "roles", label: t.tabRoles, content: <RolesPanel lang={lang} t={t} businessId={businessId} roles={rolesData} /> },
          { key: "org", label: t.tabOrg, content: <OrgTree lang={lang} t={t} businessId={businessId} departments={departments} positions={positions} /> },
        ]} />
        <p className="text-xs text-(--k-muted)">{t.ownerNote}</p>
      </div>
    </main>
  );
}
