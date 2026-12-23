import { Injectable, computed, inject, signal } from '@angular/core';
import { t } from '../../core/i18n';
import type { CalendarTask } from '../../shared/ui/calendar/calendar-model';
import type { ListChat } from '../../shared/ui/list/variants/list-chats';
import { PortalApi } from './api';
import type { PortalPunch, PortalSnapshot } from './portal.data';

@Injectable({ providedIn: 'root' })
export class PortalStore {
  private readonly api = inject(PortalApi);
  readonly loading = signal(false);
  readonly error = signal('');
  readonly snapshot = signal<PortalSnapshot | null>(null);
  readonly tasks = signal<CalendarTask[]>([]);
  readonly chats = signal<ListChat[]>([]);
  readonly punches = signal<PortalPunch[]>([]);

  readonly kpis = computed(() => this.snapshot()?.kpis ?? []);
  readonly leaves = computed(() => this.snapshot()?.leaves ?? []);
  readonly approvals = computed(() => this.snapshot()?.approvals ?? []);
  readonly notices = computed(() => this.snapshot()?.notices ?? []);
  readonly employeeId = computed(() => this.snapshot()?.employeeId ?? '');
  readonly team = computed(() => this.snapshot()?.team ?? '');
  readonly otLabels = computed(() => this.snapshot()?.otLabels ?? []);
  readonly otMetrics = computed(() => this.snapshot()?.otMetrics ?? []);
  readonly files = computed(() => this.snapshot()?.files ?? []);
  readonly forms = computed(() => this.snapshot()?.forms ?? []);
  readonly payRows = computed(() => this.snapshot()?.payRows ?? []);
  readonly banners = computed(() => this.snapshot()?.banners ?? []);
  readonly news = computed(() => this.snapshot()?.news ?? []);
  readonly activity = computed(() => this.snapshot()?.activity ?? null);
  readonly timeFacts = computed(() => this.snapshot()?.timeFacts ?? []);
  readonly shifts = computed(() => this.snapshot()?.shifts ?? []);
  readonly leaveToday = computed(() => this.snapshot()?.leaveToday ?? 0);

  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.api.load().subscribe({
      next: (snapshot) => {
        this.snapshot.set(snapshot);
        this.tasks.set([...snapshot.tasks]);
        this.chats.set([...snapshot.chats]);
        this.punches.set([...snapshot.punches]);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(t('portalLoadError'));
        this.loading.set(false);
      },
    });
  }
}
