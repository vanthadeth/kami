// Puts values into page text: fill("Join {biz}", { biz: "Cafe" }) -> "Join Cafe".
// Works in the browser and on the server.
export function fill(text: string, values: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (m, k: string) => (k in values ? String(values[k]) : m));
}

// Picks the singular text when the number is 1: plural(n, t.count_one, t.count).
export function plural(n: number, one: string, other: string): string {
  return n === 1 ? one : other;
}
