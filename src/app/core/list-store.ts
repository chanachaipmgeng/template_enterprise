import { computed, signal } from '@angular/core';
import type { Observable } from 'rxjs';
import type { ListPage, ListQuery } from './list-query';

/**
 * Shared list state for a server-style page.
 * The feature supplies the loader; this store only holds query, rows, and request status.
 */
export class ListStore<T> {
  readonly query = signal<ListQuery>({});
  readonly items = signal<T[]>([]);
  readonly total = signal(0);
  readonly statusCounts = signal<Record<string, number>>({});
  readonly loading = signal(false);
  readonly error = signal('');
  readonly loaded = signal(false);
  readonly pageCount = computed(() => Math.max(1, Math.ceil(this.total() / (this.query().pageSize ?? 8))));

  constructor(private readonly loadPage: (query: ListQuery) => Observable<ListPage<T>>) {}

  load(errorText: string): void {
    this.loading.set(true);
    this.error.set('');
    this.loadPage(this.query()).subscribe({
      next: (page) => {
        this.items.set(page.items);
        this.total.set(page.total);
        this.statusCounts.set(page.statusCounts ?? { ทั้งหมด: page.total });
        this.loaded.set(true);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(errorText);
        this.loading.set(false);
      },
    });
  }
}
