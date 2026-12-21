import type { BadgeTone } from '../badge';

export interface GridLead {
  code: string;
  name: string;
  email: string;
  status: string;
  interest: string;
  /** ISO date, "2026-12-30". */
  nextContact: string;
  owner: string;
  source: string;
  revenue: number;
}

export interface GridTicket {
  code: string;
  summary: string;
  category: string;
  estimate: string;
  /** ISO date. */
  due: string;
  priority: string;
  assignee: string;
  assigneeEmail: string;
  status: string;
}

export interface GridInvoice {
  code: string;
  customer: string;
  email: string;
  /** ISO date. */
  date: string;
  item: string;
  quantity: number;
  total: number;
  status: string;
  /** ISO date. */
  due: string;
  method: string;
}

export interface GridAsset {
  code: string;
  name: string;
  category: string;
  serial: string;
  /** ISO date. */
  warrantyEnds: string;
  status: string;
  assignee: string;
}

export interface GridRep {
  name: string;
  revenue: number;
  deals: number;
  target: number;
  /** Win rate in percent. */
  winRate: number;
  /** Performance score from 0 to 100. */
  score: number;
}

export interface GridRankedRep extends GridRep {
  rank: number;
  percent: number;
}

export interface GridRole {
  id: string;
  label: string;
}

export interface GridPermissionItem {
  id: string;
  label: string;
  /** Ids of the roles that hold this permission. */
  roles: readonly string[];
}

export interface GridPermissionGroup {
  id: string;
  label: string;
  items: readonly GridPermissionItem[];
}

/** One grid row per permission. Role columns are the boolean fields from `roleField`. */
export interface GridPermissionRow {
  code: string;
  category: string;
  permission: string;
  [roleField: string]: string | boolean;
}

export type GridScoreTone = 'good' | 'warn' | 'bad';

export const LEAD_STATUS_TONES: Record<string, BadgeTone> = {
  ใหม่: 'info',
  ติดต่อแล้ว: 'primary',
  ผ่านเกณฑ์: 'success',
  ยังไม่ชัดเจน: 'secondary',
};

export const LEVEL_TONES: Record<string, BadgeTone> = {
  สูง: 'danger',
  กลาง: 'warning',
  ต่ำ: 'success',
};

export const TICKET_STATUS_TONES: Record<string, BadgeTone> = {
  ยังไม่เริ่ม: 'secondary',
  กำลังแก้ไข: 'primary',
  แก้ไขแล้ว: 'success',
};

export const INVOICE_STATUS_TONES: Record<string, BadgeTone> = {
  ชำระแล้ว: 'success',
  รอชำระ: 'warning',
  เกินกำหนด: 'danger',
};

export const ASSET_STATUS_TONES: Record<string, BadgeTone> = {
  ใช้งานอยู่: 'success',
  ซ่อมบำรุง: 'warning',
  รอรับของ: 'info',
  สั่งซื้อแล้ว: 'primary',
};

export function roleField(roleId: string): string {
  return `role_${roleId}`;
}

export function invoiceTotals(rows: readonly GridInvoice[]): { paid: number; pending: number; total: number; count: number } {
  let paid = 0;
  let pending = 0;
  for (const row of rows) {
    if (row.status === 'ชำระแล้ว') paid += row.total;
    else pending += row.total;
  }
  return { paid, pending, total: paid + pending, count: rows.length };
}

/** Revenue as a share of the target, rounded to a whole number and limited to 0-100. */
export function percentOfTarget(revenue: number, target: number): number {
  if (!Number.isFinite(revenue) || !Number.isFinite(target) || target <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((revenue / target) * 100)));
}

export function repScoreTone(score: number): GridScoreTone {
  if (score >= 80) return 'good';
  if (score >= 60) return 'warn';
  return 'bad';
}

/** Adds rank (1 is the highest revenue) and percent of target. Keeps the input order. */
export function withRank(reps: readonly GridRep[]): GridRankedRep[] {
  const byRevenue = [...reps].sort((a, b) => b.revenue - a.revenue);
  return reps.map((rep) => ({
    ...rep,
    rank: byRevenue.indexOf(rep) + 1,
    percent: percentOfTarget(rep.revenue, rep.target),
  }));
}

export function permissionRows(groups: readonly GridPermissionGroup[], roles: readonly GridRole[]): GridPermissionRow[] {
  return groups.flatMap((group) =>
    group.items.map((item) => {
      const row: GridPermissionRow = { code: `${group.id}.${item.id}`, category: group.label, permission: item.label };
      for (const role of roles) row[roleField(role.id)] = item.roles.includes(role.id);
      return row;
    }),
  );
}

export function togglePermission(rows: readonly GridPermissionRow[], code: string, roleId: string): GridPermissionRow[] {
  const field = roleField(roleId);
  return rows.map((row) => (row.code === code ? { ...row, [field]: !row[field] } : row));
}

/** Number of permissions a role holds. */
export function grantedCount(rows: readonly GridPermissionRow[], roleId: string): number {
  const field = roleField(roleId);
  return rows.filter((row) => row[field] === true).length;
}

export function countBy<T>(rows: readonly T[], pick: (row: T) => string): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const row of rows) {
    const key = pick(row);
    counts[key] = (counts[key] ?? 0) + 1;
  }
  return counts;
}
