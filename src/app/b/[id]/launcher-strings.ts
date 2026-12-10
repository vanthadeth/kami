// Text for the app launcher and the app placeholder pages. The Khmer is a first draft.
import type { LangId } from "../../login/strings";

export const LAUNCH_STRINGS = {
  en: {
    roles: { owner: "Owner", manager: "Manager", staff: "Staff" } as Record<string, string>,
    hello: ["Good morning", "Good afternoon", "Good evening"],
    allBiz: "All businesses", switchBiz: "Switch business", yourBiz: "Your businesses", search: "Search apps", opening: "Opening, please wait.",
    title: "Choose an app", chooseBiz: "Choose another business", signOut: "Sign out", yourApps: "Your apps", layout: "App layout", cols2: "2 columns", cols3: "3 columns", list: "List", manage: "Manage business", manageSub: "Users, settings and subscription", viewOnly: "View only",
    noApps: "No apps yet", noAppsSub: "Ask the owner to give you access to an app.",
    noResults: (q: string) => `No apps match “${q}”`, noResultsSub: "Check the spelling, or ask the owner to turn the app on.",
    chips: {
      trial: (n: number) => `Free trial · ${n} days left`, ending: (n: number) => `Trial ends in ${n} days`,
      grace: (n: number) => `Grace period · ${n} days left`, readonly: () => "Read-only", paid: () => "Plan active", paused: () => "Paused",
    },
    bEnding: (n: number) => `Your free trial ends in ${n} days.`, bGrace: (n: number) => `Your trial has ended. ${n} days left before read-only.`,
    bRO: "This business is read-only. You can open apps to view and export, but not edit.",
    bPaused: "This business is paused. Contact KAMI support to turn it back on.",
    seePlans: "See plans",
    footOwner: "Turn apps on or off for this business in Settings.", footOther: "You see the apps your role allows. Ask the owner if you need another one.",
    allApps: "All apps", placeholder: "This app is not built yet.", soon: "Coming soon",
  },
  km: {
    roles: { owner: "ម្ចាស់", manager: "អ្នកគ្រប់គ្រង", staff: "បុគ្គលិក" } as Record<string, string>,
    hello: ["អរុណសួស្តី", "ទិវាសួស្តី", "សាយ័ណ្ហសួស្តី"],
    allBiz: "អាជីវកម្មទាំងអស់", switchBiz: "ប្តូរអាជីវកម្ម", yourBiz: "អាជីវកម្មរបស់អ្នក", search: "ស្វែងរកកម្មវិធី", opening: "កំពុងបើក សូមរង់ចាំ។",
    title: "ជ្រើសរើសកម្មវិធី", chooseBiz: "ជ្រើសរើសអាជីវកម្មផ្សេង", signOut: "ចាកចេញ", yourApps: "កម្មវិធីរបស់អ្នក", layout: "ទម្រង់កម្មវិធី", cols2: "២ ជួរឈរ", cols3: "៣ ជួរឈរ", list: "បញ្ជី", manage: "គ្រប់គ្រងអាជីវកម្ម", manageSub: "អ្នកប្រើ ការកំណត់ និងការជាវ", viewOnly: "មើលតែប៉ុណ្ណោះ",
    noApps: "មិនទាន់មានកម្មវិធីទេ", noAppsSub: "សុំម្ចាស់ឱ្យផ្តល់សិទ្ធិចូលប្រើកម្មវិធី។",
    noResults: (q: string) => `គ្មានកម្មវិធីត្រូវនឹង “${q}”`, noResultsSub: "ពិនិត្យអក្ខរាវិរុទ្ធ ឬសុំម្ចាស់ឱ្យបើកកម្មវិធីនោះ។",
    chips: {
      trial: (n: number) => `សាកល្បងឥតគិតថ្លៃ · នៅសល់ ${n} ថ្ងៃ`, ending: (n: number) => `សាកល្បងបញ្ចប់ក្នុង ${n} ថ្ងៃ`,
      grace: (n: number) => `រយៈពេលអនុគ្រោះ · នៅសល់ ${n} ថ្ងៃ`, readonly: () => "អានតែប៉ុណ្ណោះ", paid: () => "គម្រោងសកម្ម", paused: () => "ផ្អាក",
    },
    bEnding: (n: number) => `ការសាកល្បងរបស់អ្នកនឹងបញ្ចប់ក្នុង ${n} ថ្ងៃទៀត។`, bGrace: (n: number) => `ការសាកល្បងបានបញ្ចប់។ នៅសល់ ${n} ថ្ងៃ មុនពេលអានតែប៉ុណ្ណោះ។`,
    bRO: "អាជីវកម្មនេះជាអានតែប៉ុណ្ណោះ។ អ្នកអាចបើកកម្មវិធីដើម្បីមើល និងនាំចេញ ប៉ុន្តែមិនអាចកែប្រែបានទេ។",
    bPaused: "អាជីវកម្មនេះត្រូវបានផ្អាក។ សូមទាក់ទងជំនួយ KAMI ដើម្បីបើកវាឡើងវិញ។",
    seePlans: "មើលគម្រោង",
    footOwner: "បើក ឬបិទកម្មវិធីសម្រាប់អាជីវកម្មនេះ នៅក្នុងការកំណត់។", footOther: "អ្នកឃើញកម្មវិធីដែលតួនាទីរបស់អ្នកអនុញ្ញាត។ សុំម្ចាស់ បើអ្នកត្រូវការកម្មវិធីផ្សេងទៀត។",
    allApps: "កម្មវិធីទាំងអស់", placeholder: "កម្មវិធីនេះមិនទាន់បានបង្កើតនៅឡើយ។", soon: "ឆាប់ៗនេះ",
  },
} satisfies Record<LangId, unknown>;

export const PALETTE = {
  light: [["#E3EAF1", "#0F2A44"], ["#DDF3FF", "#0069A8"], ["#DDF7E7", "#15803D"]],
  dark: [["#1E3A55", "#C5D1DD"], ["#0E3A55", "#5CC8FF"], ["#123A2A", "#86EFAC"]],
};
