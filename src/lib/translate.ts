// Machine translation with Claude. Used only on the server, only by the console.
const MODEL = process.env.ANTHROPIC_MODEL || "claude-haiku-5-5";

export type PhraseIn = { key: string; english: string; note: string | null };
export type PhraseOut = { key: string; text: string; source: "machine" | "english_copy" };

export class TranslateError extends Error {}

const holes = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join(",");

const SYSTEM = (language: string, native: string) =>
  `You translate the interface text of KAMI, a business app for small businesses in Cambodia, from English into ${language} (${native}).
Rules:
- Use short, natural, polite wording that fits buttons, labels and messages.
- Keep placeholders such as {n} or {name} exactly as written, and keep brand and product names (KAMI, Google, Facebook, Telegram) in Latin letters.
- A "hint" says where the text shows. Use it to pick the right word. Never translate the hint.
- If a text cannot be translated, return the English text unchanged.
Reply with one JSON object only: each key maps to its translation. No other text.`;

// Translate one batch. Phrases the model skips or breaks (a lost placeholder, an empty text)
// are kept in English. A failed call throws, so the caller can show it and try again.
export async function translatePhrases(items: PhraseIn[], language: string, native: string): Promise<PhraseOut[]> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new TranslateError("Machine translation is not set up: add ANTHROPIC_API_KEY in Vercel.");

  const input = Object.fromEntries(items.map((i) => [i.key, i.note ? { text: i.english, hint: i.note } : { text: i.english }]));
  let res: Response;
  try {
    res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": apiKey, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model: MODEL, max_tokens: 8000, system: SYSTEM(language, native), messages: [{ role: "user", content: JSON.stringify(input) }] }),
      signal: AbortSignal.timeout(50_000),
    });
  } catch {
    throw new TranslateError("Could not reach the translation service. Try again.");
  }
  if (!res.ok) throw new TranslateError(res.status === 401 ? "The Anthropic API key was refused." : "The translation service had a problem. Try again.");

  const body = (await res.json()) as { content?: { type: string; text?: string }[] };
  const raw = (body.content ?? []).filter((c) => c.type === "text").map((c) => c.text ?? "").join("");
  let parsed: Record<string, unknown> = {};
  try {
    const a = raw.indexOf("{"), b = raw.lastIndexOf("}");
    parsed = JSON.parse(raw.slice(a, b + 1));
  } catch { /* every phrase stays in English below */ }

  return items.map((i) => {
    const v = parsed[i.key];
    const text = typeof v === "string" ? v : v && typeof v === "object" && typeof (v as { text?: unknown }).text === "string" ? (v as { text: string }).text : "";
    const ok = text.trim().length > 0 && holes(text) === holes(i.english);
    return ok && text.trim() !== i.english.trim()
      ? { key: i.key, text: text.trim(), source: "machine" as const }
      : { key: i.key, text: i.english, source: "english_copy" as const };
  });
}
