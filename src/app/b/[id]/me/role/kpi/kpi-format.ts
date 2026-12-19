// Shared by the Role page and KPI history: turns KPI rows from the database into what the pages show.
export type KpiItem = { name: string; actual: number; target: number; unit: "money" | "count" | "percent"; note: string };
type RawItem = { name: string; actual: number | string; target: number | string; unit: string; note: string };

export const toItem = (r: RawItem): KpiItem => ({ name: r.name, actual: Number(r.actual), target: Number(r.target), unit: r.unit as KpiItem["unit"], note: r.note });
export const pctOf = (i: KpiItem) => Math.round((i.actual / i.target) * 100);

const short = (n: number) => (Math.abs(n) >= 1000 ? `${Math.round((n / 1000) * 10) / 10}k` : String(Math.round(n * 100) / 100));
export const fmtValue = (n: number, unit: KpiItem["unit"]) => (unit === "money" ? `$${short(n)}` : unit === "percent" ? `${short(n)}%` : short(n));
