// Text for the business selection page. The Khmer is a first draft; a native speaker should check it.
import type { LangId } from "./login/strings";

export const HOME_STRINGS = {
  en: {
    chooseTitle: "Choose a business",
    chooseSub: (n: number) => (n === 1 ? "You belong to 1 business. Pick it to go in." : `You belong to ${n} businesses. Pick one to go to.`),
    create: "Create new business",
    newTag: "New",
    roles: { owner: "Owner" } as Record<string, string>,
    emptyTitle: (name: string) => `Welcome to KAMI, ${name}`,
    emptySub: "You don't have a business yet. Create one to start selling, tracking stock and managing staff.",
    createCardTitle: "Create a business",
    createCardDesc: "Set up in 4 quick steps. Free for 90 days, no card needed.",
    emptyTrial: "Free for 90 days · No card needed",
    account: "Account menu",
    lightMode: "Light mode",
    darkMode: "Dark mode",
    toLight: "Switch to light mode",
    toDark: "Switch to dark mode",
    language: "Language",
    moreLanguages: "More languages",
    signOut: "Sign out", myProfile: "My profile", preferences: "Preferences", security: "Login & security",
    there: "there",
    opening: "Opening, please wait.", working: "Working, please wait.",
    kamiId: "Your KAMI ID", copy: "Copy", copied: "Copied",
    inviteTitle: "Invitations for you", inviteSub: "A business asked you to join.",
    inviteText: (biz: string, role: string) => `${biz} invited you to join as ${role}.`,
    accept: "Accept and join", decline: "Decline", failed: "Something went wrong. Try again.",
    roleNames: { owner: "Owner", manager: "Manager", staff: "Staff" } as Record<string, string>,
  },
  km: {
    chooseTitle: "ជ្រើសអាជីវកម្ម",
    chooseSub: (n: number) => `អ្នកមាន ${n} អាជីវកម្ម។ ជ្រើសមួយដើម្បីបើក។`,
    create: "បង្កើតអាជីវកម្មថ្មី",
    newTag: "ថ្មី",
    roles: { owner: "ម្ចាស់" } as Record<string, string>,
    emptyTitle: (name: string) => `សូមស្វាគមន៍មកកាន់ KAMI, ${name}`,
    emptySub: "អ្នកមិនទាន់មានអាជីវកម្មនៅឡើយទេ។ បង្កើតមួយដើម្បីចាប់ផ្តើមលក់ តាមដានស្តុក និងគ្រប់គ្រងបុគ្គលិក។",
    createCardTitle: "បង្កើតអាជីវកម្ម",
    createCardDesc: "រៀបចំក្នុង ៤ ជំហានងាយៗ។ ឥតគិតថ្លៃ ៩០ ថ្ងៃ មិនត្រូវការកាត។",
    emptyTrial: "ឥតគិតថ្លៃ ៩០ ថ្ងៃ · មិនត្រូវការកាត",
    account: "ម៉ឺនុយគណនី",
    lightMode: "ភ្លឺ",
    darkMode: "ងងឹត",
    toLight: "ប្តូរទៅរបៀបភ្លឺ",
    toDark: "ប្តូរទៅរបៀបងងឹត",
    language: "ភាសា",
    moreLanguages: "ភាសាផ្សេងទៀត",
    signOut: "ចាកចេញ", myProfile: "ព័ត៌មានផ្ទាល់ខ្លួន", preferences: "ចំណូលចិត្ត", security: "ចូលគណនី និងសុវត្ថិភាព",
    there: "អ្នក",
    opening: "កំពុងបើក សូមរង់ចាំ។", working: "កំពុងដំណើរការ សូមរង់ចាំ។",
    kamiId: "KAMI ID របស់អ្នក", copy: "ចម្លង", copied: "បានចម្លង",
    inviteTitle: "ការអញ្ជើញសម្រាប់អ្នក", inviteSub: "អាជីវកម្មមួយបានអញ្ជើញអ្នកចូលរួម។",
    inviteText: (biz: string, role: string) => `${biz} បានអញ្ជើញអ្នកចូលរួមជា ${role}។`,
    accept: "ព្រមទទួល និងចូលរួម", decline: "បដិសេធ", failed: "មានបញ្ហា។ សូមព្យាយាមម្តងទៀត។",
    roleNames: { owner: "ម្ចាស់", manager: "អ្នកគ្រប់គ្រង", staff: "បុគ្គលិក" } as Record<string, string>,
  },
} satisfies Record<LangId, unknown>;

export type HomeStrings = (typeof HOME_STRINGS)[LangId];

// Soft logo colours for business cards, picked from the business name so a business keeps its colour.
const LOGO_COLORS = ["#C5D1DD", "#BAE6FD", "#BBF7D0", "#FDE68A", "#FBCFE8", "#DDD6FE"];
export function logoColor(name: string) {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.codePointAt(0)!) >>> 0;
  return LOGO_COLORS[h % LOGO_COLORS.length];
}
export function initials(name: string) {
  return name.trim().split(/\s+/).map((w) => Array.from(w)[0] ?? "").join("").slice(0, 2).toUpperCase();
}
