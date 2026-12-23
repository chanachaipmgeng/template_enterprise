import { of, throwError } from 'rxjs';
import { ListStore } from './list-store';

describe('ListStore', () => {
  it('loads a page into the shared list signals', () => {
    const store = new ListStore<{ id: string }>((query) => {
      expect(query.page).toBe(2);
      return of({ items: [{ id: 'a' }], total: 9, statusCounts: { ทั้งหมด: 9 } });
    });
    store.query.set({ page: 2, pageSize: 8 });
    store.load('failed');
    expect(store.items()).toEqual([{ id: 'a' }]);
    expect(store.total()).toBe(9);
    expect(store.statusCounts()).toEqual({ ทั้งหมด: 9 });
    expect(store.loaded()).toBe(true);
    expect(store.loading()).toBe(false);
    expect(store.error()).toBe('');
    expect(store.pageCount()).toBe(2);
  });

  it('keeps the previous rows and records the error text', () => {
    const store = new ListStore<{ id: string }>(() => throwError(() => new Error('no')));
    store.items.set([{ id: 'keep' }]);
    store.load('โหลดไม่สำเร็จ');
    expect(store.items()).toEqual([{ id: 'keep' }]);
    expect(store.error()).toBe('โหลดไม่สำเร็จ');
    expect(store.loading()).toBe(false);
    expect(store.loaded()).toBe(false);
  });
});
