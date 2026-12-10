import { Injectable, computed, signal } from '@angular/core';
import { ListQuery } from '../../core/list-query';

export interface RecordRow {
  id: string;
  code: string;
  title: string;
  owner: string;
  status: 'ร่าง' | 'กำลังทำ' | 'รอตรวจ' | 'เสร็จ' | 'ระงับ';
  progress: number;
  active: boolean;
  updatedOn: string;
  docUrl?: string;
}

const SEED: RecordRow[] = [
  { id: 'r1', code: 'ES-1001', title: 'จัดทำแม่แบบสัญญาบริการ', owner: 'กานต์', status: 'กำลังทำ', progress: 62, active: true, updatedOn: '2026-12-10T09:30:00', docUrl: 'https://angular.dev' },
  { id: 'r2', code: 'ES-1002', title: 'ตรวจรายการค่าใช้จ่ายเดือนนี้', owner: 'มิน', status: 'รอตรวจ', progress: 40, active: true, updatedOn: '2026-12-09' },
  { id: 'r3', code: 'ES-1003', title: 'ปิดงานติดตั้งจุดบริการ', owner: 'นที', status: 'เสร็จ', progress: 100, active: true, updatedOn: '2026-12-08' },
  { id: 'r4', code: 'ES-1004', title: 'ร่างนโยบายการเข้าถึงข้อมูล', owner: 'ฟ้า', status: 'ร่าง', progress: 15, active: true, updatedOn: '2026-12-07' },
  { id: 'r5', code: 'ES-1005', title: 'ติดตามเอกสารที่ค้างส่ง', owner: 'กานต์', status: 'ระงับ', progress: 8, active: false, updatedOn: '2026-12-06' },
  { id: 'r6', code: 'ES-1006', title: 'ปรับผังสิทธิ์ผู้ดูแล', owner: 'มิน', status: 'กำลังทำ', progress: 55, active: true, updatedOn: '2026-12-05' },
  { id: 'r7', code: 'ES-1007', title: 'สรุปผลตรวจคุณภาพรอบนี้', owner: 'นที', status: 'รอตรวจ', progress: 33, active: true, updatedOn: '2026-12-04' },
  { id: 'r8', code: 'ES-1008', title: 'เตรียมรายการส่งมอบลูกค้า', owner: 'ฟ้า', status: 'เสร็จ', progress: 100, active: true, updatedOn: '2026-12-03' },
  { id: 'r9', code: 'ES-1009', title: 'ทบทวนแบบฟอร์มรับเรื่อง', owner: 'กานต์', status: 'ร่าง', progress: 20, active: true, updatedOn: '2026-12-02' },
];

@Injectable({ providedIn: 'root' })
export class RecordsStore {
  private readonly rows = signal<RecordRow[]>(SEED);
  readonly query = signal<ListQuery>({ status: 'ทั้งหมด' });

  readonly all = this.rows.asReadonly();

  readonly filtered = computed(() => {
    const q = this.query();
    const status = q.status && q.status !== 'ทั้งหมด' ? q.status : '';
    const search = (q.search ?? '').trim().toLowerCase();
    return this.rows().filter((row) => {
      if (status && row.status !== status) return false;
      if (!search) return true;
      return `${row.code} ${row.title} ${row.owner}`.toLowerCase().includes(search);
    });
  });

  setStatus(status: string): void {
    this.query.update((current) => ({ ...current, status }));
  }

  add(row: Omit<RecordRow, 'id'>): void {
    this.rows.update((list) => [{ ...row, id: `r${Date.now()}` }, ...list]);
  }

  remove(id: string): void {
    this.rows.update((list) => list.filter((row) => row.id !== id));
  }

  byId(id: string): RecordRow | undefined {
    return this.rows().find((row) => row.id === id);
  }
}
