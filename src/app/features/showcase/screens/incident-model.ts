import { startOfDay } from '../../../shared/ui/date-model';

export type IncidentSeverity = 'critical' | 'high' | 'medium' | 'low' | 'info';
export type IncidentStatus = 'new' | 'triage' | 'containing' | 'resolved';
export type IncidentView = 'board' | 'timeline';
export type IncidentFilter = 'all' | IncidentSeverity;
export type IncidentAlertStatus = 'new' | 'assigned' | 'suppressed' | 'resolved';

export interface IncidentOwner {
  id: string;
  name: string;
  title: string;
}

export interface IncidentAlert {
  id: string;
  title: string;
  source: string;
  at: Date;
  status: IncidentAlertStatus;
}

export interface IncidentNote {
  text: string;
  author: string;
  at: Date;
}

export interface Incident {
  id: string;
  code: string;
  title: string;
  severity: IncidentSeverity;
  status: IncidentStatus;
  ownerId: string | null;
  openedAt: Date;
  startedAt: Date;
  updatedAt: Date;
  alerts: IncidentAlert[];
  notes: IncidentNote[];
}

export interface IncidentSummary {
  open: number;
  unowned: number;
  critical: number;
}

export interface TimelineWindow {
  start: Date;
  end: Date;
  days: Date[];
}

export interface BarSpan {
  left: number;
  width: number;
  open: boolean;
}

export const INCIDENT_STATUSES: readonly IncidentStatus[] = ['new', 'triage', 'containing', 'resolved'];
export const INCIDENT_SEVERITIES: readonly IncidentSeverity[] = ['critical', 'high', 'medium', 'low', 'info'];
export const INCIDENT_FILTERS: readonly IncidentFilter[] = ['all', 'critical', 'high', 'medium', 'low'];
export const INCIDENT_VIEWS: readonly IncidentView[] = ['board', 'timeline'];

const DAY_MS = 24 * 60 * 60 * 1000;
const MIN_BAR = 1.2;

export function addDays(date: Date, days: number): Date {
  const start = startOfDay(date);
  return new Date(start.getFullYear(), start.getMonth(), start.getDate() + days);
}

export function isOpen(incident: Incident): boolean {
  return incident.status !== 'resolved';
}

export function incidentSummary(rows: readonly Incident[]): IncidentSummary {
  const open = rows.filter(isOpen);
  return {
    open: open.length,
    unowned: open.filter((row) => !row.ownerId).length,
    critical: open.filter((row) => row.severity === 'critical').length,
  };
}

export function filterIncidents(rows: readonly Incident[], filter: IncidentFilter): Incident[] {
  if (filter === 'all') return [...rows];
  return rows.filter((row) => row.severity === filter);
}

export function incidentsIn(rows: readonly Incident[], status: IncidentStatus): Incident[] {
  return rows.filter((row) => row.status === status);
}

export function nextIncidentStatus(status: IncidentStatus): IncidentStatus | null {
  const index = INCIDENT_STATUSES.indexOf(status);
  if (index < 0 || index >= INCIDENT_STATUSES.length - 1) return null;
  return INCIDENT_STATUSES[index + 1] ?? null;
}

export function incidentById(rows: readonly Incident[], id: string): Incident | undefined {
  return rows.find((row) => row.id === id);
}

export function ownerById(owners: readonly IncidentOwner[], id: string | null): IncidentOwner | undefined {
  if (!id) return undefined;
  return owners.find((owner) => owner.id === id);
}

/** Last seven days, ending at the start of tomorrow so today is a full column. */
export function timelineWindow(now: Date): TimelineWindow {
  const today = startOfDay(now);
  const start = addDays(today, -6);
  const end = addDays(today, 1);
  const days = Array.from({ length: 7 }, (_, index) => addDays(start, index));
  return { start, end, days };
}

export function nowPercent(window: TimelineWindow, now: Date): number {
  return clampPercent(((now.getTime() - window.start.getTime()) / spanMs(window)) * 100);
}

export function barSpan(incident: Incident, window: TimelineWindow, now: Date): BarSpan {
  const span = spanMs(window);
  const rawStart = Math.max(incident.startedAt.getTime(), window.start.getTime());
  const rawEnd = isOpen(incident) ? now.getTime() : incident.updatedAt.getTime();
  const end = Math.min(Math.max(rawEnd, rawStart), window.end.getTime());
  const start = Math.min(rawStart, end);
  const left = clampPercent(((start - window.start.getTime()) / span) * 100);
  const width = Math.max(((end - start) / span) * 100, MIN_BAR);
  return { left, width: Math.min(width, 100 - left), open: isOpen(incident) };
}

export function timelineRows(rows: readonly Incident[]): Incident[] {
  return [...rows].sort((a, b) => a.startedAt.getTime() - b.startedAt.getTime() || a.code.localeCompare(b.code));
}

export function incidentNameIssue(title: string): boolean {
  return title.trim().length < 4;
}

export function moveIncident(rows: readonly Incident[], id: string, status: IncidentStatus, now: Date): Incident[] {
  return rows.map((row) => {
    if (row.id !== id || row.status === status) return row;
    const alerts =
      status === 'resolved'
        ? row.alerts.map((alert) => (alert.status === 'suppressed' ? alert : { ...alert, status: 'resolved' as const }))
        : row.alerts;
    return { ...row, status, updatedAt: now, alerts };
  });
}

export function reopenIncident(rows: readonly Incident[], id: string, now: Date): Incident[] {
  return rows.map((row) => {
    if (row.id !== id || row.status !== 'resolved') return row;
    return {
      ...row,
      status: 'triage',
      updatedAt: now,
      alerts: row.alerts.map((alert) => (alert.status === 'resolved' ? { ...alert, status: 'assigned' as const } : alert)),
    };
  });
}

export function addIncidentNote(rows: readonly Incident[], id: string, text: string, author: string, now: Date): Incident[] {
  const note = text.trim();
  if (!note) return [...rows];
  return rows.map((row) => {
    if (row.id !== id) return row;
    return { ...row, updatedAt: now, notes: [...row.notes, { text: note, author, at: now }] };
  });
}

export function createIncident(
  rows: readonly Incident[],
  draft: { title: string; severity: IncidentSeverity; ownerId: string | null },
  now: Date,
  seq: number,
): Incident[] {
  const title = draft.title.trim();
  if (incidentNameIssue(title)) return [...rows];
  const created: Incident = {
    id: `inc-${seq}`,
    code: `INC-${seq}`,
    title,
    severity: draft.severity,
    status: 'new',
    ownerId: draft.ownerId,
    openedAt: now,
    startedAt: now,
    updatedAt: now,
    alerts: [],
    notes: [],
  };
  return [created, ...rows];
}

export function isIncidentStatus(value: string): value is IncidentStatus {
  return (INCIDENT_STATUSES as readonly string[]).includes(value);
}

export function isIncidentSeverity(value: string): value is IncidentSeverity {
  return (INCIDENT_SEVERITIES as readonly string[]).includes(value);
}

function spanMs(window: TimelineWindow): number {
  return Math.max(window.end.getTime() - window.start.getTime(), DAY_MS);
}

function clampPercent(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, value));
}
