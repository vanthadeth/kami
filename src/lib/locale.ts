// The date format for a language code: en-GB and km-KH for the two built-in languages,
// the language's own format for any other (the browser falls back to English if it has none).
export function dateLocale(lang: string): string {
  return lang === "en" ? "en-GB" : lang === "km" ? "km-KH" : lang;
}
