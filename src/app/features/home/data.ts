import { Injectable, computed, inject, signal } from '@angular/core';
import { t } from '../../core/i18n';
import { HomeApi, HomeSnapshot } from './api';

export interface HomeActivity {
  id: string;
  title: string;
  when: string;
}

export interface HomeChartPoint {
  x: string;
  opened: number;
  closed: number;
}

export const HOME_SEED: HomeSnapshot = {
  openCount: 18,
  doneCount: 42,
  reviewCount: 6,
  teamCount: 9,
  activities: [
    { id: 'a1', title: 'อัปเดตรายการสัญญาฉบับร่าง', when: 'วันนี้ 09:20' },
    { id: 'a2', title: 'ส่งรายงานประจำสัปดาห์', when: 'เมื่อวาน 16:05' },
    { id: 'a3', title: 'เพิ่มสมาชิกทีมปฏิบัติการ', when: 'เมื่อวาน 11:40' },
  ],
  chart: [
    { x: 'จ.', opened: 8, closed: 5 },
    { x: 'อ.', opened: 12, closed: 9 },
    { x: 'พ.', opened: 9, closed: 7 },
    { x: 'พฤ.', opened: 14, closed: 11 },
    { x: 'ศ.', opened: 11, closed: 13 },
  ],
  today: [
    { title: 'ตรวจรายการค่าใช้จ่ายเดือนนี้', owner: 'มิน', status: 'รอตรวจ' },
    { title: 'จัดทำแม่แบบสัญญาบริการ', owner: 'กานต์', status: 'กำลังทำ' },
    { title: 'สรุปผลตรวจคุณภาพรอบนี้', owner: 'นที', status: 'รอตรวจ' },
  ],
};

@Injectable({ providedIn: 'root' })
export class HomeStore {
  private readonly api = inject(HomeApi);
  readonly loading = signal(false);
  readonly error = signal('');
  readonly snapshot = signal<HomeSnapshot | null>(null);

  readonly openCount = computed(() => this.snapshot()?.openCount ?? 0);
  readonly doneCount = computed(() => this.snapshot()?.doneCount ?? 0);
  readonly reviewCount = computed(() => this.snapshot()?.reviewCount ?? 0);
  readonly teamCount = computed(() => this.snapshot()?.teamCount ?? 0);
  readonly activities = computed(() => this.snapshot()?.activities ?? []);
  readonly chart = computed(() => this.snapshot()?.chart ?? []);
  readonly today = computed(() => this.snapshot()?.today ?? []);

  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.api.load().subscribe({
      next: (snapshot) => {
        this.snapshot.set(snapshot);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(t('homeLoadError'));
        this.loading.set(false);
      },
    });
  }
}
