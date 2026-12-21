import { ORG_PEOPLE, buildOrgConnectors, buildOrgNodes, orgInitials, orgReports } from './org-chart.data';

describe('org chart data', () => {
  it('skips a leading vowel when taking Thai initials', () => {
    expect(orgInitials('เกศินี รัตนากร')).toBe('กร');
    expect(orgInitials('วรเดช ศรีสวัสดิ์')).toBe('วศ');
  });

  it('has exactly one root and every other person has a known manager', () => {
    const ids = new Set(ORG_PEOPLE.map((person) => person.id));
    expect(ORG_PEOPLE.filter((person) => person.parentId === null).length).toBe(1);
    for (const person of ORG_PEOPLE) {
      if (person.parentId) expect(ids.has(person.parentId)).toBe(true);
    }
  });

  it('builds one node per person and one connector per reporting line', () => {
    const nodes = buildOrgNodes(ORG_PEOPLE, 'full', 'TopToBottom', true, false);
    expect(nodes.length).toBe(ORG_PEOPLE.length);
    expect(buildOrgConnectors(ORG_PEOPLE, false).length).toBe(ORG_PEOPLE.length - 1);
  });

  it('shows expand icons only for managers', () => {
    const nodes = buildOrgNodes(ORG_PEOPLE, 'compact', 'LeftToRight', true, true);
    const root = nodes.find((node) => node.id === 'p1');
    const leaf = nodes.find((node) => node.id === 'p31');
    expect(orgReports(ORG_PEOPLE, 'p1')).toBeGreaterThan(0);
    expect(root?.expandIcon).toBeDefined();
    expect(leaf?.expandIcon).toBeUndefined();
  });

  it('hides the icons when the chart is not expandable', () => {
    const nodes = buildOrgNodes(ORG_PEOPLE, 'full', 'TopToBottom', false, false);
    expect(nodes.find((node) => node.id === 'p1')?.expandIcon?.shape).toBe('None');
  });

  it('escapes names inside the card markup', () => {
    const [root] = ORG_PEOPLE;
    const nodes = buildOrgNodes([{ ...root!, name: '<b>x</b> y' }], 'full', 'TopToBottom', true, false);
    const shape = nodes[0]!.shape as { content?: string };
    expect(shape.content).not.toContain('<b>x');
  });
});
