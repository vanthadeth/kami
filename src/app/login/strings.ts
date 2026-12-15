// Sign-in page text, language list and the language and theme cookies.

// A language code such as "en", "km" or "th". Live languages come from the database.
export type LangId = string;

export type LanguageOption = { id: LangId; label: string };

// Shown only when the database cannot be reached.
export const FALLBACK_LANGUAGES: LanguageOption[] = [
  { id: "en", label: "English" },
  { id: "km", label: "ខ្មែរ (Khmer)" },
];

// When more than this many languages exist, the list shows this many plus a "More languages" button.
export const MAX_LANGUAGES_SHOWN = 5;

// English is the master text. Other languages come from the database (group "signin"),
// see src/lib/i18n.ts. A missing translation shows the English line.
export const SIGNIN_EN = {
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
};

// Words this page shares with other pages: they are translated once, in the Common group.
export const SIGNIN_SHARED: Partial<Record<keyof typeof SIGNIN_EN, string>> = {
  soon: "common.soon",
  language: "common.language",
  toDark: "common.toDark",
  toLight: "common.toLight",
  working: "common.working",
};

export type Strings = { [K in keyof typeof SIGNIN_EN]: string };

export const LANG_COOKIE = "kami-lang";
export const THEME_COOKIE = "kami-theme";

// Any well-formed language code. A language that is not live has no translations for visitors,
// so its pages simply show English.
export function parseLang(v: string | undefined): LangId {
  return v && /^[a-z]{2,3}(-[A-Z]{2})?$/.test(v) ? v : "en";
}
export function parseTheme(v: string | undefined): "light" | "dark" {
  return v === "dark" ? "dark" : "light";
}
