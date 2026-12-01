// Text for the Users & roles page (member list). The Khmer is a first draft.
import type { LangId } from "../../../login/strings";

export const USERS_STRINGS = {
  en: {
    title: "Users & roles",
    count: (m: number, i: number) => `${m} ${m === 1 ? "user" : "users"}${i > 0 ? ` · ${i} pending` : ""}`,
    members: "Members", you: "You", never: "Not signed in yet",
    roles: { owner: "Owner", manager: "Manager", staff: "Staff" } as Record<string, string>,
    status: { active: "Active", suspended: "Suspended", discharged: "Discharged" } as Record<string, string>,
    overrides: (n: number) => `${n} ${n === 1 ? "override" : "overrides"}`,
    signedIn: (d: string) => `Last signed in ${d}`,
    pendingTitle: "Pending invitations", viaId: "KAMI ID request", viaLink: "Invite link",
    waiting: "Waiting for them", linkLeft: (n: number) => `Link works for ${n} more ${n === 1 ? "day" : "days"}`, expired: "Link expired",
    emptyPending: "No pending invitations.", ownerNote: "Only the owner sees this page.",
    allApps: "All apps", colUser: "User", colRole: "Role", colStatus: "Status", colAccess: "Access",
    viewOnlyNote: "You can look at the team here. Adding people and changing roles is coming next.",
  },
  km: {
    title: "អ្នកប្រើ និងតួនាទី",
    count: (m: number, i: number) => `អ្នកប្រើ ${m}${i > 0 ? ` · រង់ចាំ ${i}` : ""}`,
    members: "សមាជិក", you: "អ្នក", never: "មិនទាន់បានចូល",
    roles: { owner: "ម្ចាស់", manager: "អ្នកគ្រប់គ្រង", staff: "បុគ្គលិក" } as Record<string, string>,
    status: { active: "សកម្ម", suspended: "ផ្អាក", discharged: "បានបញ្ឈប់" } as Record<string, string>,
    overrides: (n: number) => `ការកែសម្រួល ${n}`,
    signedIn: (d: string) => `ចូលចុងក្រោយ ${d}`,
    pendingTitle: "ការអញ្ជើញដែលកំពុងរង់ចាំ", viaId: "សំណើ KAMI ID", viaLink: "តំណអញ្ជើញ",
    waiting: "កំពុងរង់ចាំពួកគេ", linkLeft: (n: number) => `តំណប្រើបានរយៈពេល ${n} ថ្ងៃទៀត`, expired: "តំណផុតកំណត់",
    emptyPending: "គ្មានការអញ្ជើញដែលកំពុងរង់ចាំទេ។", ownerNote: "មានតែម្ចាស់ប៉ុណ្ណោះដែលឃើញទំព័រនេះ។",
    allApps: "កម្មវិធីទាំងអស់", colUser: "អ្នកប្រើ", colRole: "តួនាទី", colStatus: "ស្ថានភាព", colAccess: "សិទ្ធិ",
    viewOnlyNote: "អ្នកអាចមើលក្រុមនៅទីនេះ។ ការបន្ថែមមនុស្ស និងប្តូរតួនាទីនឹងមកដល់ឆាប់ៗ។",
  },
} satisfies Record<LangId, unknown>;
