import { RECORD_SEED } from './data';
import { pageRecords } from './api';

describe('pageRecords', () => {
  it('filters, sorts, and pages the seed rows', () => {
    const page = pageRecords(RECORD_SEED, { status: 'ร่าง', page: 1, pageSize: 1, sort: 'code', sortDir: 'asc' });
    expect(page.total).toBe(2);
    expect(page.items).toHaveLength(1);
    expect(page.items[0]?.code).toBe('ES-1004');
    expect(page.statusCounts?.['ร่าง']).toBe(2);
    expect(page.statusCounts?.['ทั้งหมด']).toBe(9);
  });

  it('searches code, title, and owner', () => {
    const page = pageRecords(RECORD_SEED, { search: 'กานต์', page: 1, pageSize: 8 });
    expect(page.total).toBe(3);
    expect(page.items.every((row) => row.owner === 'กานต์')).toBe(true);
  });
});
