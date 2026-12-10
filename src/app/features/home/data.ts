import { Injectable, computed, signal } from '@angular/core';

export interface HomeActivity {
  id: string;
  title: string;
  when: string;
}

@Injectable({ providedIn: 'root' })
export class HomeStore {
  readonly openCount = signal(18);
  readonly doneCount = signal(42);
  readonly reviewCount = signal(6);
  readonly teamCount = signal(9);
  readonly activities = signal<HomeActivity[]>([
    { id: 'a1', title: 'อัปเดตรายการสัญญาฉบับร่าง', when: 'วันนี้ 09:20' },
    { id: 'a2', title: 'ส่งรายงานประจำสัปดาห์', when: 'เมื่อวาน 16:05' },
    { id: 'a3', title: 'เพิ่มสมาชิกทีมปฏิบัติการ', when: 'เมื่อวาน 11:40' },
  ]);

  readonly chart = computed(() => [
    { x: 'จ.', opened: 8, closed: 5 },
    { x: 'อ.', opened: 12, closed: 9 },
    { x: 'พ.', opened: 9, closed: 7 },
    { x: 'พฤ.', opened: 14, closed: 11 },
    { x: 'ศ.', opened: 11, closed: 13 },
  ]);
}
