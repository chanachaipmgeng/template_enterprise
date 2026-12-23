import {
  addIncidentNote,
  barSpan,
  createIncident,
  filterIncidents,
  incidentNameIssue,
  incidentSummary,
  moveIncident,
  nextIncidentStatus,
  nowPercent,
  reopenIncident,
  timelineWindow,
  type Incident,
} from './incident-model';

const NOW = new Date(2026, 11, 23, 10, 24);

function incident(partial: Partial<Incident> & Pick<Incident, 'id' | 'status' | 'severity'>): Incident {
  return {
    code: partial.code ?? partial.id,
    title: partial.title ?? partial.id,
    ownerId: partial.ownerId ?? 'kant',
    openedAt: partial.openedAt ?? new Date(2026, 11, 20, 8, 0),
    startedAt: partial.startedAt ?? new Date(2026, 11, 20, 8, 0),
    updatedAt: partial.updatedAt ?? new Date(2026, 11, 21, 9, 0),
    alerts: partial.alerts ?? [],
    notes: partial.notes ?? [],
    ...partial,
  };
}

const rows: Incident[] = [
  incident({ id: 'open-critical', status: 'containing', severity: 'critical', ownerId: 'fah' }),
  incident({ id: 'open-unowned', status: 'new', severity: 'high', ownerId: null }),
  incident({ id: 'open-medium', status: 'triage', severity: 'medium' }),
  incident({
    id: 'closed',
    status: 'resolved',
    severity: 'critical',
    startedAt: new Date(2026, 11, 18, 9, 0),
    updatedAt: new Date(2026, 11, 18, 12, 0),
    alerts: [
      { id: 'a1', title: 'แจ้ง', source: 'เครื่อง', at: NOW, status: 'assigned' },
      { id: 'a2', title: 'ระงับ', source: 'เครื่อง', at: NOW, status: 'suppressed' },
    ],
  }),
];

describe('incident-model', () => {
  it('counts open incidents, missing owners, and open critical items', () => {
    expect(incidentSummary(rows)).toEqual({ open: 3, unowned: 1, critical: 1 });
  });

  it('filters the board by severity and leaves every row when the filter is all', () => {
    expect(filterIncidents(rows, 'all')).toHaveLength(4);
    expect(filterIncidents(rows, 'critical').map((row) => row.id)).toEqual(['open-critical', 'closed']);
  });

  it('runs an open bar to now and stops a resolved bar at the last move', () => {
    const window = timelineWindow(NOW);
    const open = barSpan(rows[0]!, window, NOW);
    const closed = barSpan(rows[3]!, window, NOW);
    expect(open.open).toBe(true);
    expect(closed.open).toBe(false);
    expect(open.left + open.width).toBeCloseTo(nowPercent(window, NOW), 5);
    expect(closed.left + closed.width).toBeLessThan(nowPercent(window, NOW));
    expect(window.days).toHaveLength(7);
  });

  it('rejects a name shorter than four letters and advances status in order', () => {
    expect(incidentNameIssue('abc')).toBe(true);
    expect(incidentNameIssue('  เหตุใหม่  ')).toBe(false);
    expect(nextIncidentStatus('new')).toBe('triage');
    expect(nextIncidentStatus('containing')).toBe('resolved');
    expect(nextIncidentStatus('resolved')).toBeNull();
  });

  it('closes linked alerts when an incident is resolved and reopens it to triage', () => {
    const resolved = moveIncident(rows, 'closed', 'resolved', NOW);
    expect(resolved.find((row) => row.id === 'closed')?.alerts.map((alert) => alert.status)).toEqual([
      'assigned',
      'suppressed',
    ]);
    const moved = moveIncident(rows, 'open-medium', 'resolved', NOW);
    const closed = moved.find((row) => row.id === 'open-medium');
    expect(closed?.status).toBe('resolved');
    const withAlerts = moveIncident(
      [
        incident({
          id: 'live',
          status: 'triage',
          severity: 'low',
          alerts: [{ id: 'a3', title: 'แจ้ง', source: 'เครื่อง', at: NOW, status: 'new' }],
        }),
      ],
      'live',
      'resolved',
      NOW,
    );
    expect(withAlerts[0]?.alerts[0]?.status).toBe('resolved');
    const reopened = reopenIncident(withAlerts, 'live', NOW);
    expect(reopened[0]?.status).toBe('triage');
    expect(reopened[0]?.alerts[0]?.status).toBe('assigned');
  });

  it('adds a note, ignores a blank note, and creates a new incident at the front', () => {
    const noted = addIncidentNote(rows, 'open-medium', '  ตรวจแล้ว  ', 'กานต์', NOW);
    expect(noted.find((row) => row.id === 'open-medium')?.notes[0]?.text).toBe('ตรวจแล้ว');
    expect(addIncidentNote(rows, 'open-medium', '   ', 'กานต์', NOW)[2]?.notes).toEqual([]);
    const created = createIncident(rows, { title: 'เหตุใหม่จากคิว', severity: 'info', ownerId: null }, NOW, 560);
    expect(created[0]?.code).toBe('INC-560');
    expect(created[0]?.status).toBe('new');
    expect(created).toHaveLength(5);
    expect(createIncident(rows, { title: 'ab', severity: 'low', ownerId: null }, NOW, 561)).toHaveLength(4);
  });
});
