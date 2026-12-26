import { HOUR_MS } from '../../../core/time';
import {
  activeCount,
  canChangeRole,
  canRemove,
  filterPeople,
  inviteIssues,
  invitedCount,
  onlineCount,
  nameMark,
  orgIssues,
  parseStatusFilter,
  reverseHeat,
  seatPercent,
  seatsFree,
  teamIssues,
  workShares,
  type TeamGroup,
  type TeamPerson,
} from './team-workspace-model';

const NOW = Date.parse('2026-12-23T10:00:00.000Z');

function person(partial: Partial<TeamPerson> & Pick<TeamPerson, 'id' | 'status'>): TeamPerson {
  return {
    name: partial.name ?? partial.id,
    email: partial.email ?? `${partial.id}@org.example`,
    teamId: partial.teamId ?? 'ops',
    title: partial.title ?? 'เจ้าหน้าที่',
    role: partial.role ?? 'editor',
    lastSeen: partial.lastSeen ?? null,
    ...partial,
  };
}

const people: TeamPerson[] = [
  person({ id: 'owner', status: 'active', role: 'owner', you: true, lastSeen: new Date(NOW - 10 * 60_000).toISOString(), name: 'มาลี' }),
  person({ id: 'lead', status: 'active', role: 'admin', lastSeen: new Date(NOW - 2 * HOUR_MS).toISOString(), name: 'ธนา', teamId: 'ops' }),
  person({ id: 'care', status: 'active', role: 'viewer', lastSeen: new Date(NOW - 20 * 60_000).toISOString(), name: 'กานต์', teamId: 'care', email: 'kan@org.example' }),
  person({ id: 'invite', status: 'invited', role: 'editor', name: 'หทัย', teamId: 'care', email: 'hathai@org.example' }),
];

const teams: TeamGroup[] = [
  { id: 'ops', name: 'ปฏิบัติการ', summary: '', leadId: 'lead', tone: 'primary', openWork: 2, load: 2, tasks: [] },
  { id: 'care', name: 'บริการ', summary: '', leadId: 'care', tone: 'teal', openWork: 1, load: 1, tasks: [] },
  { id: 'finance', name: 'การเงิน', summary: '', leadId: 'lead', tone: 'amber', openWork: 0, load: 0, tasks: [] },
];

describe('team-workspace-model', () => {
  it('counts active people, open invites, and visits inside the last hour', () => {
    expect(activeCount(people)).toBe(3);
    expect(invitedCount(people)).toBe(1);
    expect(onlineCount(people, NOW)).toBe(2);
    expect(seatsFree(people, 4)).toBe(0);
    expect(seatPercent(people, 8)).toBe(50);
    expect(seatPercent(people, 0)).toBe(0);
  });

  it('filters the roster by team, status, and a Thai query', () => {
    expect(filterPeople(people, '', 'care', 'all').map((row) => row.id)).toEqual(['care', 'invite']);
    expect(filterPeople(people, '', 'all', 'invited').map((row) => row.id)).toEqual(['invite']);
    expect(filterPeople(people, 'กานต์', 'all', 'all').map((row) => row.id)).toEqual(['care']);
    expect(filterPeople(people, 'ไม่มี', 'all', 'all')).toEqual([]);
  });

  it('shares work so the percents add up to 100', () => {
    const shares = workShares(teams);
    expect(shares.map((row) => row.share)).toEqual([67, 33, 0]);
    expect(shares.reduce((sum, row) => sum + row.share, 0)).toBe(100);
    expect(workShares(teams.map((team) => ({ ...team, load: 0 }))).every((row) => row.share === 0)).toBe(true);
  });

  it('rejects a blank, invalid, duplicate, or full invite and a blank team', () => {
    expect(inviteIssues({ email: ' ', teamId: 'ops', role: 'editor' }, people, 8, ['ops'])).toEqual(['email']);
    expect(inviteIssues({ email: 'not-mail', teamId: 'ops', role: 'editor' }, people, 8, ['ops'])).toEqual(['emailInvalid']);
    expect(inviteIssues({ email: 'KAN@org.example', teamId: 'ops', role: 'editor' }, people, 8, ['ops'])).toEqual(['duplicate']);
    expect(inviteIssues({ email: 'new@org.example', teamId: 'ops', role: 'editor' }, people, 4, ['ops'])).toEqual(['seats']);
    expect(inviteIssues({ email: 'new@org.example', teamId: 'ops', role: 'editor' }, people, 8, ['ops'])).toEqual([]);
    expect(teamIssues({ name: ' ', summary: '', leadId: 'lead' }, people)).toEqual(['name']);
    expect(teamIssues({ name: 'ทีมใหม่', summary: '', leadId: 'invite' }, people)).toEqual(['lead']);
    expect(orgIssues({ name: ' ', summary: 'เดิม' })).toEqual(['name']);
    expect(canChangeRole(people[0]!)).toBe(false);
    expect(canRemove(people[0]!)).toBe(false);
    expect(canRemove(people[1]!)).toBe(true);
  });

  it('marks a name, reverses heatmap rows, and parses the status filter', () => {
    expect(nameMark(' กานต์ ')).toBe('ก');
    expect(nameMark('  ')).toBe('ท');
    expect(reverseHeat([[1, 2], [3, 4]])).toEqual([[3, 4], [1, 2]]);
    expect(parseStatusFilter('invited')).toBe('invited');
    expect(parseStatusFilter('nope')).toBeNull();
  });
});
