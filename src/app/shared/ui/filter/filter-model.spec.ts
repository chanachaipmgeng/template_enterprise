import {
  activeCount,
  addCondition,
  describeValue,
  emptyValue,
  emptyValues,
  flattenFields,
  isActive,
  matchOptions,
  moveRange,
  newCondition,
  percentOf,
  removeCondition,
  setValue,
  summarize,
  toggleId,
  updateCondition,
  validConditions,
  type FilterFieldDef,
} from './filter-model';

const FIELDS: FilterFieldDef[] = [
  { id: 'city', kind: 'select', label: 'เมือง', options: [{ id: 'bkk', label: 'กรุงเทพ' }, { id: 'cnx', label: 'เชียงใหม่' }] },
  { id: 'skills', kind: 'tags', label: 'ทักษะ', options: [{ id: 'ts', label: 'TypeScript' }, { id: 'py', label: 'Python' }] },
  { id: 'remote', kind: 'switch', label: 'ทำงานระยะไกล', description: 'เฉพาะงานระยะไกล' },
  { id: 'rating', kind: 'range', label: 'คะแนน', min: 0, max: 5, unit: '+ ดาว' },
  { id: 'price', kind: 'range', label: 'ราคา', min: 0, max: 100, dual: true },
  { id: 'since', kind: 'date', label: 'ตั้งแต่' },
];

describe('filter-model', () => {
  it('starts every field empty', () => {
    expect(emptyValue(FIELDS[0])).toBe('');
    expect(emptyValue(FIELDS[1])).toEqual([]);
    expect(emptyValue(FIELDS[2])).toBe(false);
    expect(emptyValue(FIELDS[3])).toBe(0);
    expect(emptyValue(FIELDS[4])).toEqual([0, 100]);
    expect(Object.keys(emptyValues(FIELDS))).toHaveLength(FIELDS.length);
  });

  it('knows when a field is set', () => {
    const empty = emptyValues(FIELDS);
    expect(activeCount(FIELDS, empty)).toBe(0);
    expect(isActive(FIELDS[0], 'bkk')).toBe(true);
    expect(isActive(FIELDS[1], ['ts'])).toBe(true);
    expect(isActive(FIELDS[2], true)).toBe(true);
    expect(isActive(FIELDS[3], 4)).toBe(true);
    expect(isActive(FIELDS[4], [0, 60])).toBe(true);
    expect(isActive(FIELDS[4], [0, 100])).toBe(false);
    expect(isActive(FIELDS[5], '   ')).toBe(false);
    expect(activeCount(FIELDS, setValue(setValue(empty, 'city', 'cnx'), 'remote', true))).toBe(2);
  });

  it('toggles an id in a list without touching the original', () => {
    const list = ['a'];
    expect(toggleId(list, 'b')).toEqual(['a', 'b']);
    expect(toggleId(list, 'a')).toEqual([]);
    expect(list).toEqual(['a']);
  });

  it('matches options by label, ignoring case', () => {
    const options = FIELDS[1].options ?? [];
    expect(matchOptions(options, 'TYPE').map((o) => o.id)).toEqual(['ts']);
    expect(matchOptions(options, '  ')).toHaveLength(2);
    expect(matchOptions(options, 'zzz')).toEqual([]);
  });

  it('keeps range handles from crossing', () => {
    expect(moveRange([20, 60], 'from', 80)).toEqual([60, 60]);
    expect(moveRange([20, 60], 'to', 5)).toEqual([20, 20]);
    expect(moveRange([20, 60], 'to', 90)).toEqual([20, 90]);
  });

  it('gives the share of the track', () => {
    expect(percentOf(FIELDS[3], 2.5)).toBe(50);
    expect(percentOf(FIELDS[3], 9)).toBe(100);
    expect(percentOf({ id: 'x', kind: 'range', label: 'x', min: 5, max: 5 }, 5)).toBe(0);
  });

  it('describes values with option labels', () => {
    expect(describeValue(FIELDS[0], 'bkk')).toBe('กรุงเทพ');
    expect(describeValue(FIELDS[1], ['ts', 'py'])).toBe('TypeScript, Python');
    expect(describeValue(FIELDS[3], 4)).toBe('4+ ดาว');
    expect(describeValue(FIELDS[4], [10, 60])).toBe('10–60');
    expect(describeValue(FIELDS[0], '')).toBe('');
  });

  it('summarizes only the fields that are set', () => {
    const values = setValue(setValue(emptyValues(FIELDS), 'city', 'bkk'), 'remote', true);
    expect(summarize(FIELDS, values)).toEqual(['เมือง: กรุงเทพ', 'ทำงานระยะไกล']);
  });

  it('flattens sections in order', () => {
    const ids = flattenFields([
      { id: 'a', label: 'A', fields: [FIELDS[0]] },
      { id: 'b', label: 'B', fields: [FIELDS[1], FIELDS[2]] },
    ]).map((def) => def.id);
    expect(ids).toEqual(['city', 'skills', 'remote']);
  });

  it('edits a list of conditions', () => {
    const a = newCondition('status', 'is', 'open');
    const b = newCondition();
    expect(a.id).not.toBe(b.id);
    let list = addCondition([], a);
    list = addCondition(list, b);
    expect(validConditions(list)).toEqual([a]);
    list = updateCondition(list, b.id, { field: 'owner', op: 'is', value: 'Tom' });
    expect(validConditions(list)).toHaveLength(2);
    list = removeCondition(list, a.id);
    expect(list.map((entry) => entry.id)).toEqual([b.id]);
  });
});
