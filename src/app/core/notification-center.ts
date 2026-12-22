import { Injectable, computed, effect, signal } from '@angular/core';
import { environment } from '../../environments/environment';
import {
  addItem,
  markAllRead,
  markRead,
  removeItem,
  resolveItem,
  unreadCount,
  type NotificationItem,
} from './notification-model';
import { t } from './i18n';
import { MINUTE_MS, isoAgo } from './time';

const STORAGE_KEY = 'es-notices';

export type NotificationDraft = Omit<NotificationItem, 'id' | 'at' | 'read'>;

/**
 * History of notifications for the bell and its panel. Kept in `sessionStorage` like the demo session.
 * With the mock API it starts with a few sample items; the toasts of `ShellNotice` are added as they happen.
 */
@Injectable({ providedIn: 'root' })
export class NotificationCenter {
  private readonly state = signal<NotificationItem[]>(load());
  private counter = 0;

  readonly items = this.state.asReadonly();
  readonly unread = computed(() => unreadCount(this.state()));

  constructor() {
    effect(() => save(this.state()));
  }

  add(draft: NotificationDraft): void {
    const id = `n-${Date.now()}-${this.counter++}`;
    this.state.update((items) => addItem(items, { ...draft, id, at: new Date().toISOString(), read: false }));
  }

  markRead(id: string): void {
    this.state.update((items) => markRead(items, id));
  }

  markAll(tab?: string): void {
    this.state.update((items) => markAllRead(items, tab));
  }

  remove(id: string): void {
    this.state.update((items) => removeItem(items, id));
  }

  /** Answers a request such as accept or deny: the buttons go away and the answer is added to the text. */
  resolve(id: string, answer: string): void {
    this.state.update((items) => resolveItem(items, id, answer));
  }
}

function load(): NotificationItem[] {
  if (typeof sessionStorage === 'undefined') return [];
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed as NotificationItem[];
    }
  } catch {
    /* A broken value falls back to the sample items. */
  }
  return environment.useMockApi ? seed(Date.now()) : [];
}

function save(items: readonly NotificationItem[]): void {
  if (typeof sessionStorage === 'undefined') return;
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    /* Storage can be full or blocked; the list still works for this page. */
  }
}

function seed(now: number): NotificationItem[] {
  const ago = (minutes: number) => isoAgo(minutes, MINUTE_MS, now);
  return [
    {
      id: 'seed-leave',
      person: 'สมชาย ใจดี',
      title: 'ขออนุมัติลาพักร้อน 3 วัน',
      text: 'ตั้งแต่ 24 ธ.ค. 2569',
      at: ago(5),
      tags: ['following'],
      actions: [
        { id: 'accept', label: t('notifAccept'), kind: 'primary' },
        { id: 'deny', label: t('notifDeny'), kind: 'flat' },
      ],
    },
    { id: 'seed-file', person: 'มาลา วงศ์ทอง', title: 'เพิ่มไฟล์ใหม่ในคำขอ REQ-1042', at: ago(62), tags: ['following'] },
    { id: 'seed-sent', tone: 'success', title: 'ส่งคำขอสำเร็จ', text: 'REQ-1039 ถูกส่งให้หัวหน้าแล้ว', at: ago(190), read: true },
    { id: 'seed-mention', person: 'วิภา สุขใจ', title: 'กล่าวถึงคุณในบันทึกประชุม', text: 'ช่วยตรวจสอบมติข้อ 3', at: ago(60 * 26), tags: ['following'] },
    { id: 'seed-report', tone: 'info', glyph: 'file', title: 'สรุปรายงานประจำเดือนพร้อมแล้ว', at: ago(60 * 24 * 5), read: true, tags: ['archive'] },
  ];
}
