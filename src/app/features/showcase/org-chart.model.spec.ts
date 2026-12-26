import { ORG_PEOPLE, ORG_UNITS } from './org-chart.data';
import {
  applyOrgLayout,
  applyOrgSearch,
  clampZoom,
  descendantUnitIds,
  filterPeople,
  iconNodeId,
  nextAssistant,
  searchPeople,
  type OrgLayoutTree,
  sliderNumber,
  uniquePositions,
  visibleFromFilters,
  withAncestors,
} from './org-chart.model';

describe('org chart model', () => {
  it('finds people by employee code, name, or title', () => {
    expect(searchPeople(ORG_PEOPLE, 'ES-1113', 'th').map((person) => person.id)).toEqual(['p13']);
    expect(searchPeople(ORG_PEOPLE, 'กนกวรรณ', 'th').map((person) => person.id)).toEqual(['p13']);
    expect(searchPeople(ORG_PEOPLE, 'วิศวกรเชลล์', 'th').some((person) => person.id === 'p13')).toBe(true);
    expect(searchPeople(ORG_PEOPLE, 'screen block designer', 'en').map((person) => person.id)).toEqual(['p14']);
  });

  it('returns no matches for a blank query', () => {
    expect(searchPeople(ORG_PEOPLE, '   ', 'th')).toEqual([]);
  });

  it('includes descendant units when a parent line is chosen', () => {
    const ids = descendantUnitIds(ORG_UNITS, 'u-product');
    expect(ids.has('u-product')).toBe(true);
    expect(ids.has('u-shell')).toBe(true);
    expect(ids.has('u-blocks')).toBe(true);
    expect(ids.has('u-account')).toBe(false);
  });

  it('shrinks the chart when a unit filter is applied and keeps managers', () => {
    const visible = visibleFromFilters(ORG_PEOPLE, { position: '', unitId: 'u-shell' }, 'th');
    expect(visible.length).toBeLessThan(ORG_PEOPLE.length);
    expect(visible.some((person) => person.id === 'p13')).toBe(true);
    expect(visible.some((person) => person.id === 'p1')).toBe(true);
    expect(visible.some((person) => person.id === 'p24')).toBe(false);
  });

  it('shrinks the chart when a position filter is applied', () => {
    const visible = visibleFromFilters(ORG_PEOPLE, { position: 'นักบัญชี', unitId: '' }, 'th');
    expect(visible.map((person) => person.id)).toEqual(['p1', 'p6', 'p23', 'p24']);
  });

  it('keeps the current chart when search finds nothing', () => {
    const current = visibleFromFilters(ORG_PEOPLE, { position: '', unitId: 'u-account' }, 'th');
    const outcome = applyOrgSearch(ORG_PEOPLE, current, 'ไม่มีคนนี้', 'th');
    expect(outcome.empty).toBe(true);
    expect(outcome.people).toBe(current);
    expect(outcome.matches).toEqual([]);
  });

  it('keeps a previously shrunk chart when the next search misses', () => {
    const shrunk = applyOrgSearch(ORG_PEOPLE, ORG_PEOPLE, 'ES-1411', 'th').people;
    const outcome = applyOrgSearch(ORG_PEOPLE, shrunk, 'ไม่มีคนนี้', 'th');
    expect(outcome.empty).toBe(true);
    expect(outcome.people).toBe(shrunk);
    expect(shrunk.length).toBeLessThan(ORG_PEOPLE.length);
  });

  it('shrinks to a match and ancestors when search hits', () => {
    const outcome = applyOrgSearch(ORG_PEOPLE, ORG_PEOPLE, 'ES-1411', 'th');
    expect(outcome.empty).toBe(false);
    expect(outcome.matches.map((person) => person.id)).toEqual(['p24']);
    expect(outcome.people.some((person) => person.id === 'p24')).toBe(true);
    expect(outcome.people.some((person) => person.id === 'p1')).toBe(true);
    expect(outcome.people.length).toBeLessThan(ORG_PEOPLE.length);
  });

  it('lists unique titles for the position filter', () => {
    expect(uniquePositions(ORG_PEOPLE, 'th')).toContain('นักบัญชี');
    expect(filterPeople(ORG_PEOPLE, { position: 'นักบัญชี', unitId: '' }, 'th').map((person) => person.id)).toEqual(['p24']);
    expect(withAncestors(ORG_PEOPLE, ORG_PEOPLE.filter((person) => person.id === 'p24')).some((person) => person.id === 'p1')).toBe(
      true,
    );
  });

  it('reads the diagram expand icon id and clamps zoom', () => {
    expect(iconNodeId({ id: 'p1_icon_content_rect' } as unknown as EventTarget)).toBe('p1');
    expect(iconNodeId({ id: 'p1' } as unknown as EventTarget)).toBeUndefined();
    expect(clampZoom(8)).toBe(20);
    expect(clampZoom(240)).toBe(200);
    expect(sliderNumber([55])).toBe(55);
    expect(sliderNumber(40)).toBe(40);
  });

  it('places assistants beside the manager and turns the tree for a vertical alignment', () => {
    const people = [
      ...ORG_PEOPLE,
      nextAssistant(ORG_PEOPLE[0]!, 0),
    ];
    const tree: OrgLayoutTree = { children: ['p3', 'a1'], hasSubTree: false, level: 2 };
    applyOrgLayout(tree, people, 'vertical-left');
    expect(tree.assistants).toEqual(['a1']);
    expect(tree.children).toEqual(['p3']);
    expect(tree.orientation).toBe('Vertical');
    expect(tree.type).toBe('Left');
  });
});
