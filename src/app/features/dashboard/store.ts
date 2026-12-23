import { Injectable, computed, inject, signal } from '@angular/core';
import { t } from '../../core/i18n';
import { RequestState } from '../../core/request-state';
import { DashboardApi } from './api';
import type { BudgetSnapshot } from './dashboard.data';

@Injectable({ providedIn: 'root' })
export class DashboardStore {
  private readonly api = inject(DashboardApi);
  private readonly request = new RequestState();
  readonly loading = this.request.loading;
  readonly error = this.request.error;
  readonly loaded = this.request.loaded;
  readonly snapshot = signal<BudgetSnapshot | null>(null);

  readonly categories = computed(() => this.snapshot()?.categories ?? []);
  readonly months = computed(() => this.snapshot()?.months ?? []);
  readonly year = computed(() => this.snapshot()?.year ?? new Date().getFullYear());

  load(): void {
    this.request.run(this.api.load(), t('budLoadError'), (snapshot) => this.snapshot.set(snapshot));
  }
}
