import { Injectable, computed, inject, signal } from '@angular/core';
import { t } from '../../core/i18n';
import { DashboardApi } from './api';
import type { BudgetSnapshot } from './dashboard.data';

@Injectable({ providedIn: 'root' })
export class DashboardStore {
  private readonly api = inject(DashboardApi);
  readonly loading = signal(false);
  readonly error = signal('');
  readonly snapshot = signal<BudgetSnapshot | null>(null);

  readonly categories = computed(() => this.snapshot()?.categories ?? []);
  readonly months = computed(() => this.snapshot()?.months ?? []);
  readonly year = computed(() => this.snapshot()?.year ?? new Date().getFullYear());

  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.api.load().subscribe({
      next: (snapshot) => {
        this.snapshot.set(snapshot);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(t('budLoadError'));
        this.loading.set(false);
      },
    });
  }
}
