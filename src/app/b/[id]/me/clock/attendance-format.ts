// Turns an attendance row from the database into the plain strings the Clock page shows (times in the business time zone).
export type DayRow = { date: string; inAt: string; outAt: string; late: number };
type Raw = { work_date: string; clock_in: string; clock_out: string | null; late_minutes: number };

const hm = (iso: string, tz: string) => new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: tz });
export const dayRow = (r: Raw, tz: string): DayRow => ({ date: r.work_date, inAt: hm(r.clock_in, tz), outAt: r.clock_out ? hm(r.clock_out, tz) : "", late: r.late_minutes });
export const todayIn = (tz: string) => new Date().toLocaleDateString("sv-SE", { timeZone: tz });   // YYYY-MM-DD
