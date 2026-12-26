import { HOUR_MS } from '../../../core/time';
import { isEmail } from '../../../shared/ui/modal/modal-model';

export type TeamTab = 'overview' | 'people' | 'groups';

export type TeamRole = 'owner' | 'admin' | 'editor' | 'viewer';

export type TeamAssignableRole = Exclude<TeamRole, 'owner'>;

export type TeamStatus = 'active' | 'invited';

export type TeamTone = 'primary' | 'teal' | 'violet' | 'amber';

export type TeamStatusFilter = 'all' | TeamStatus;

export interface TeamOrg {
  name: string;
  summary: string;
  plan: string;
  seatLimit: number;
}

export interface TeamGroup {
  id: string;
  name: string;
  summary: string;
  leadId: string;
  tone: TeamTone;
  openWork: number;
  load: number;
  tasks: readonly string[];
}

export interface TeamPerson {
  id: string;
  name: string;
  email: string;
  teamId: string;
  title: string;
  role: TeamRole;
  status: TeamStatus;
  /** ISO time of the last visit. Null while the invite is still open. */
  lastSeen: string | null;
  you?: boolean;
}

export interface TeamChange {
  id: string;
  personId: string;
  text: string;
  at: string;
}

export interface TeamWorkspace {
  org: TeamOrg;
  teams: TeamGroup[];
  people: TeamPerson[];
  changes: TeamChange[];
  /** Rows are Monday to Sunday. Columns are the hour slots. */
  heat: number[][];
}

export interface InviteDraft {
  email: string;
  teamId: string;
  role: string;
}

export interface TeamDraft {
  name: string;
  summary: string;
  leadId: string;
}

export interface OrgDraft {
  name: string;
  summary: string;
}

export type InviteIssue = 'email' | 'emailInvalid' | 'team' | 'role' | 'duplicate' | 'seats';

export type TeamIssue = 'name' | 'lead';

export type OrgIssue = 'name';

export const TEAM_TABS: readonly TeamTab[] = ['overview', 'people', 'groups'];

export const TEAM_ASSIGNABLE_ROLES: readonly TeamAssignableRole[] = ['admin', 'editor', 'viewer'];

export const TEAM_TONES: readonly TeamTone[] = ['primary', 'teal', 'violet', 'amber'];

export const HEAT_HOURS = ['06', '08', '10', '12', '14', '16', '18'] as const;

export function activeCount(people: readonly TeamPerson[]): number {
  return people.filter((person) => person.status === 'active').length;
}

export function invitedCount(people: readonly TeamPerson[]): number {
  return people.filter((person) => person.status === 'invited').length;
}

export function onlineCount(people: readonly TeamPerson[], now: number, windowMs = HOUR_MS): number {
  return people.filter((person) => {
    if (person.status !== 'active' || !person.lastSeen) return false;
    const seen = Date.parse(person.lastSeen);
    return Number.isFinite(seen) && now - seen <= windowMs && now - seen >= 0;
  }).length;
}

export function seatsUsed(people: readonly TeamPerson[]): number {
  return people.length;
}

export function seatsFree(people: readonly TeamPerson[], seatLimit: number): number {
  return Math.max(0, seatLimit - seatsUsed(people));
}

export function seatPercent(people: readonly TeamPerson[], seatLimit: number): number {
  if (seatLimit <= 0) return 0;
  return Math.min(100, Math.round((seatsUsed(people) / seatLimit) * 100));
}

export function membersOf(people: readonly TeamPerson[], teamId: string): TeamPerson[] {
  return people.filter((person) => person.teamId === teamId);
}

export function personById(people: readonly TeamPerson[], id: string): TeamPerson | undefined {
  return people.find((person) => person.id === id);
}

export function teamById(teams: readonly TeamGroup[], id: string): TeamGroup | undefined {
  return teams.find((team) => team.id === id);
}

export function openWorkTotal(teams: readonly TeamGroup[]): number {
  return teams.reduce((sum, team) => sum + team.openWork, 0);
}

export function filterPeople(
  people: readonly TeamPerson[],
  query: string,
  teamId: string,
  status: TeamStatusFilter,
): TeamPerson[] {
  const needle = query.trim().toLocaleLowerCase('th');
  return people.filter((person) => {
    if (teamId !== 'all' && person.teamId !== teamId) return false;
    if (status !== 'all' && person.status !== status) return false;
    if (!needle) return true;
    const hay = `${person.name} ${person.email} ${person.title}`.toLocaleLowerCase('th');
    return hay.includes(needle);
  });
}

/** Shares that add up to 100. An empty or zero total stays at 0 and never becomes NaN. */
export function workShares(teams: readonly TeamGroup[]): { id: string; load: number; share: number }[] {
  const total = teams.reduce((sum, team) => sum + Math.max(0, team.load), 0);
  if (total <= 0) return teams.map((team) => ({ id: team.id, load: team.load, share: 0 }));
  const rows = teams.map((team) => {
    const exact = (Math.max(0, team.load) / total) * 100;
    return { id: team.id, load: team.load, exact, share: Math.floor(exact) };
  });
  let left = 100 - rows.reduce((sum, row) => sum + row.share, 0);
  const order = rows
    .map((row, index) => ({ index, rest: row.exact - row.share }))
    .sort((a, b) => b.rest - a.rest || a.index - b.index);
  for (const item of order) {
    if (left <= 0) break;
    rows[item.index]!.share += 1;
    left -= 1;
  }
  return rows.map((row) => ({ id: row.id, load: row.load, share: row.share }));
}

export function canChangeRole(person: TeamPerson): boolean {
  return person.role !== 'owner';
}

export function canRemove(person: TeamPerson): boolean {
  return person.role !== 'owner' && !person.you;
}

export function inviteIssues(
  draft: InviteDraft,
  people: readonly TeamPerson[],
  seatLimit: number,
  teamIds: readonly string[],
): InviteIssue[] {
  const issues: InviteIssue[] = [];
  const email = draft.email.trim();
  if (!email) issues.push('email');
  else if (!isEmail(email)) issues.push('emailInvalid');
  else if (people.some((person) => person.email.toLocaleLowerCase('en') === email.toLocaleLowerCase('en'))) {
    issues.push('duplicate');
  }
  if (!teamIds.includes(draft.teamId)) issues.push('team');
  if (!TEAM_ASSIGNABLE_ROLES.includes(draft.role as TeamAssignableRole)) issues.push('role');
  if (seatsFree(people, seatLimit) <= 0) issues.push('seats');
  return issues;
}

export function teamIssues(draft: TeamDraft, people: readonly TeamPerson[]): TeamIssue[] {
  const issues: TeamIssue[] = [];
  if (!draft.name.trim()) issues.push('name');
  if (!personById(people, draft.leadId) || personById(people, draft.leadId)?.status !== 'active') issues.push('lead');
  return issues;
}

export function orgIssues(draft: OrgDraft): OrgIssue[] {
  return draft.name.trim() ? [] : ['name'];
}

export function nextTone(teams: readonly TeamGroup[]): TeamTone {
  return TEAM_TONES[teams.length % TEAM_TONES.length] ?? 'primary';
}

export function heatPeak(heat: readonly (readonly number[])[]): number {
  let peak = 0;
  for (const row of heat) {
    for (const value of row) peak = Math.max(peak, value);
  }
  return peak;
}

/** First letter of a name, or a Thai fallback when the name is blank. */
export function nameMark(name: string): string {
  return name.trim().slice(0, 1) || 'ท';
}

/** Syncfusion draws the first heatmap row at the bottom, so reverse to put Monday on top. */
export function reverseHeat(heat: readonly (readonly number[])[]): number[][] {
  return [...heat].reverse().map((row) => [...row]);
}

export function parseStatusFilter(value: string): TeamStatusFilter | null {
  return value === 'all' || value === 'active' || value === 'invited' ? value : null;
}
