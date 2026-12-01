// Works out what the subscription screen should say from a business's subscription row.
// Prices and paid plans do not exist yet, so "paid" is only a status we may see later.

export type SubRow = {
  status: "trialing" | "active" | "expired" | "suspended";
  created_at: string;
  trial_ends_at: string | null;
  grace_days: number;
};

export type SubPhase = "trial" | "ending" | "grace" | "readonly" | "paid" | "paused";

export type SubView = {
  phase: SubPhase;
  trialDays: number;      // length of the trial, e.g. 90
  graceDays: number;      // e.g. 14
  day: number;            // day of the trial (or of the grace period in grace)
  daysLeft: number;       // days left in the trial, or before read-only in grace
  progress: number;       // 0..1
  started: Date;
  trialEnd: Date;
  readOnlyFrom: Date;
};

const DAY = 24 * 60 * 60 * 1000;
const ENDING_SOON_DAYS = 14;

export function subscriptionView(sub: SubRow, now = new Date()): SubView {
  const started = new Date(sub.created_at);
  const trialEnd = sub.trial_ends_at ? new Date(sub.trial_ends_at) : new Date(started.getTime() + 90 * DAY);
  const readOnlyFrom = new Date(trialEnd.getTime() + sub.grace_days * DAY);
  const trialDays = Math.max(1, Math.round((trialEnd.getTime() - started.getTime()) / DAY));
  const base = { trialDays, graceDays: sub.grace_days, started, trialEnd, readOnlyFrom };

  if (sub.status === "suspended") return { ...base, phase: "paused", day: 0, daysLeft: 0, progress: 1 };
  if (sub.status === "active") return { ...base, phase: "paid", day: 0, daysLeft: 0, progress: 1 };
  if (sub.status === "expired" || now >= readOnlyFrom) return { ...base, phase: "readonly", day: 0, daysLeft: 0, progress: 1 };

  if (now < trialEnd) {
    const daysLeft = Math.max(1, Math.ceil((trialEnd.getTime() - now.getTime()) / DAY));
    const day = Math.min(trialDays, Math.floor((now.getTime() - started.getTime()) / DAY) + 1);
    return { ...base, phase: daysLeft <= ENDING_SOON_DAYS ? "ending" : "trial", day, daysLeft, progress: day / trialDays };
  }
  const daysLeft = Math.max(1, Math.ceil((readOnlyFrom.getTime() - now.getTime()) / DAY));
  const day = Math.max(1, sub.grace_days - daysLeft + 1);
  return { ...base, phase: "grace", day, daysLeft, progress: day / Math.max(1, sub.grace_days) };
}
