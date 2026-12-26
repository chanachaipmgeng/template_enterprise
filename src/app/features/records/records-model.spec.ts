import {
  RECORD_STATUS_ALL,
  recordsFilterFields,
  recordsFilterValues,
  recordsSearchOf,
  recordsStatusOf,
  recordsStatusOptions,
} from './records-model';

describe('records model', () => {
  it('turns status rows into filter options with counts', () => {
    expect(recordsStatusOptions([{ id: 'ร่าง', label: 'ร่าง', count: 2 }])).toEqual([{ id: 'ร่าง', label: 'ร่าง', count: 2 }]);
  });

  it('defines search and status fields', () => {
    const fields = recordsFilterFields('ค้นหา', 'สถานะ', [{ id: RECORD_STATUS_ALL, label: 'ทั้งหมด' }]);
    expect(fields.map((field) => field.kind)).toEqual(['search', 'radio']);
  });

  it('reads search and status from filter values', () => {
    expect(recordsFilterValues('สัญญา', 'ร่าง')).toEqual({ search: 'สัญญา', status: 'ร่าง' });
    expect(recordsFilterValues(undefined, undefined)['status']).toBe(RECORD_STATUS_ALL);
    expect(recordsSearchOf('  กานต์  ')).toBe('  กานต์  ');
    expect(recordsStatusOf('')).toBe(RECORD_STATUS_ALL);
    expect(recordsStatusOf('เสร็จ')).toBe('เสร็จ');
  });
});
