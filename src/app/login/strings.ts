// Sign-in page text. Only English and Khmer exist so far. The Khmer is a first draft and
// should be checked by a native speaker before launch.

export type LangId = "en" | "km";

export const LANGUAGES: { id: LangId; label: string }[] = [
  { id: "en", label: "English" },
  { id: "km", label: "ខ្មែរ (Khmer)" },
];

// When more than this many languages exist, the list shows this many plus a "More languages" button.
export const MAX_LANGUAGES_SHOWN = 5;

export const STRINGS = {
  en: {
    headline: "Run your whole business from one app.",
    trial: "Free for 90 days. No card needed.",
    title: "Sign in or create an account",
    sub: "Pick the account you already use.",
    google: "Continue with Google",
    googleBusy: "Opening Google…",
    googleStatus: "Opening Google, please wait.",
    facebook: "Continue with Facebook",
    telegram: "Continue with Telegram",
    soon: "Soon",
    nopw: "No password to remember. New here? The same button creates your account.",
    agree: "By continuing you agree to the Terms and the Privacy Policy.",
    error: "Sign-in did not work. Please try again.",
    language: "Language",
    chooseLanguage: "Choose a language",
    moreLanguages: "More languages",
    toDark: "Switch to dark mode",
    toLight: "Switch to light mode",
    working: "Working, please wait.",
  },
  km: {
    headline: "គ្រប់គ្រងអាជីវកម្មទាំងមូល ក្នុងកម្មវិធីតែមួយ។",
    trial: "ឥតគិតថ្លៃ ៩០ ថ្ងៃ។ មិនត្រូវការកាត។",
    title: "ចូល ឬ បង្កើតគណនី",
    sub: "ជ្រើសគណនីដែលអ្នកប្រើរួចហើយ។",
    google: "បន្តជាមួយ Google",
    googleBusy: "កំពុងបើក Google…",
    googleStatus: "កំពុងបើក Google សូមរង់ចាំ។",
    facebook: "បន្តជាមួយ Facebook",
    telegram: "បន្តជាមួយ Telegram",
    soon: "ឆាប់ៗនេះ",
    nopw: "មិនចាំបាច់ចាំពាក្យសម្ងាត់។ ថ្មីមែនទេ? ប៊ូតុងដដែលនេះបង្កើតគណនីឱ្យអ្នក។",
    agree: "ដោយបន្ត អ្នកយល់ព្រមលើលក្ខខណ្ឌ និងគោលការណ៍ឯកជនភាព។",
    error: "ការចូលមិនបានជោគជ័យទេ។ សូមព្យាយាមម្តងទៀត។",
    language: "ភាសា",
    chooseLanguage: "ជ្រើសភាសា",
    moreLanguages: "ភាសាផ្សេងទៀត",
    toDark: "ប្តូរទៅរបៀបងងឹត",
    toLight: "ប្តូរទៅរបៀបភ្លឺ",
    working: "កំពុងដំណើរការ សូមរង់ចាំ។",
  },
} as const;

export type Strings = (typeof STRINGS)[LangId];

export const LANG_COOKIE = "kami-lang";
export const THEME_COOKIE = "kami-theme";

export function parseLang(v: string | undefined): LangId {
  return v === "km" ? "km" : "en";
}
export function parseTheme(v: string | undefined): "light" | "dark" {
  return v === "dark" ? "dark" : "light";
}
