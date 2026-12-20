import { Injectable, computed, inject, signal } from '@angular/core';
import { ListQuery } from '../../core/list-query';
import { RecordsApi } from './api';

export interface RecordHistoryItem {
  at: string;
  text: string;
}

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
  description: string;
  history: RecordHistoryItem[];
}

export const RECORD_SEED: RecordRow[] = [
  {
    id: 'r1',
    code: 'ES-1001',
    title: 'จัดทำแม่แบบสัญญาบริการ',
    owner: 'กานต์',
    status: 'กำลังทำ',
    progress: 62,
    active: true,
    updatedOn: '2026-12-10T09:30:00',
    docUrl: 'https://angular.dev',
    description: 'ร่างแม่แบบสัญญาสำหรับงานบริการรายปี พร้อมข้อกำหนดการส่งมอบ',
    history: [
      { at: '2026-12-10T09:30:00', text: 'กานต์อัปเดตความคืบหน้าเป็น 62%' },
      { at: '2026-12-08T14:10:00', text: 'ส่งร่างให้ฝ่ายกฎหมายตรวจ' },
    ],
  },
  {
    id: 'r2',
    code: 'ES-1002',
    title: 'ตรวจรายการค่าใช้จ่ายเดือนนี้',
    owner: 'มิน',
    status: 'รอตรวจ',
    progress: 40,
    active: true,
    updatedOn: '2026-12-09',
    description: 'รวบรวมใบเสร็จและเทียบกับงบประมาณที่อนุมัติ',
    history: [{ at: '2026-12-09', text: 'มินส่งรายการให้หัวหน้าทีมตรวจ' }],
  },
  {
    id: 'r3',
    code: 'ES-1003',
    title: 'ปิดงานติดตั้งจุดบริการ',
    owner: 'นที',
    status: 'เสร็จ',
    progress: 100,
    active: true,
    updatedOn: '2026-12-08',
    description: 'ติดตั้งและทดสอบจุดบริการครบตามแผน',
    history: [{ at: '2026-12-08', text: 'นทียืนยันปิดงาน' }],
  },
  {
    id: 'r4',
    code: 'ES-1004',
    title: 'ร่างนโยบายการเข้าถึงข้อมูล',
    owner: 'ฟ้า',
    status: 'ร่าง',
    progress: 15,
    active: true,
    updatedOn: '2026-12-07',
    description: 'กำหนดบทบาทและขอบเขตการเข้าถึงข้อมูลลูกค้า',
    history: [{ at: '2026-12-07', text: 'ฟ้าสร้างฉบับร่าง' }],
  },
  {
    id: 'r5',
    code: 'ES-1005',
    title: 'ติดตามเอกสารที่ค้างส่ง',
    owner: 'กานต์',
    status: 'ระงับ',
    progress: 8,
    active: false,
    updatedOn: '2026-12-06',
    description: 'รอเอกสารจากหน่วยงานภายนอก จึงพักรายการไว้ก่อน',
    history: [{ at: '2026-12-06', text: 'ระงับรายการเพราะเอกสารไม่ครบ' }],
  },
  {
    id: 'r6',
    code: 'ES-1006',
    title: 'ปรับผังสิทธิ์ผู้ดูแล',
    owner: 'มิน',
    status: 'กำลังทำ',
    progress: 55,
    active: true,
    updatedOn: '2026-12-05',
    description: 'ทบทวนสิทธิ์ผู้ดูแลระบบตามโครงสร้างทีมใหม่',
    history: [{ at: '2026-12-05', text: 'มินปรับรายชื่อผู้ดูแล' }],
  },
  {
    id: 'r7',
    code: 'ES-1007',
    title: 'สรุปผลตรวจคุณภาพรอบนี้',
    owner: 'นที',
    status: 'รอตรวจ',
    progress: 33,
    active: true,
    updatedOn: '2026-12-04',
    description: 'รวมผลตรวจคุณภาพและประเด็นที่ต้องแก้',
    history: [{ at: '2026-12-04', text: 'นทีส่งสรุปให้ตรวจ' }],
  },
  {
    id: 'r8',
    code: 'ES-1008',
    title: 'เตรียมรายการส่งมอบลูกค้า',
    owner: 'ฟ้า',
    status: 'เสร็จ',
    progress: 100,
    active: true,
    updatedOn: '2026-12-03',
    description: 'จัดชุดเอกสารส่งมอบและรายการตรวจรับ',
    history: [{ at: '2026-12-03', text: 'ฟ้าปิดรายการหลังส่งมอบ' }],
  },
  {
    id: 'r9',
    code: 'ES-1009',
    title: 'ทบทวนแบบฟอร์มรับเรื่อง',
    owner: 'กานต์',
    status: 'ร่าง',
    progress: 20,
    active: true,
    updatedOn: '2026-12-02',
    description: 'ปรับช่องทางรับเรื่องให้ครบตามขั้นตอนปฏิบัติ',
    history: [{ at: '2026-12-02', text: 'กานต์เปิดฉบับร่าง' }],
  },
];

@Injectable({ providedIn: 'root' })
export class RecordsStore {
  private readonly api = inject(RecordsApi);
  private readonly rows = signal<RecordRow[]>([]);
  readonly query = signal<ListQuery>({ status: 'ทั้งหมด' });
  readonly loading = signal(false);
  readonly error = signal('');
  readonly loaded = signal(false);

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

  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.api.list().subscribe({
      next: (rows) => {
        this.rows.set(rows);
        this.loaded.set(true);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('โหลดรายการไม่สำเร็จ');
        this.loading.set(false);
      },
    });
  }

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
