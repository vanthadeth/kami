// Turns a leave_requests row from the database into the plain shape the Leave page uses.
export type LeaveStatus = "pending" | "approved" | "declined" | "void";
export type LeaveKind = "annual" | "sick" | "unpaid";
export type LeavePart = "full" | "first" | "second";
export type Req = { id: string; kind: LeaveKind; from: string; to: string; part: LeavePart; days: number; status: LeaveStatus; sent: string; decided: string | null };
type Raw = { id: string; kind: string; from_date: string; to_date: string; part: string; days: number | string; status: string; created_at: string; decided_at: string | null };

export const toReq = (r: Raw): Req => ({
  id: r.id, kind: r.kind as LeaveKind, from: r.from_date, to: r.to_date, part: r.part as LeavePart,
  days: Number(r.days), status: r.status as LeaveStatus, sent: r.created_at, decided: r.decided_at,
});
