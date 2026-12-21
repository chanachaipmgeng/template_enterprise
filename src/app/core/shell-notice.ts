import { Injectable, inject } from '@angular/core';
import { NotificationCenter } from './notification-center';

export type ShellNoticeType = 'info' | 'success' | 'warning' | 'error';

export interface ShellNoticePayload {
  text: string;
  type?: ShellNoticeType;
  title?: string;
}

export type ShellNoticeHandler = (payload: ShellNoticePayload) => void;

@Injectable({ providedIn: 'root' })
export class ShellNotice {
  private readonly center = inject(NotificationCenter);
  private handler: ShellNoticeHandler | null = null;

  bind(handler: ShellNoticeHandler): void {
    this.handler = handler;
  }

  show(text: string, type: ShellNoticeType = 'info', title?: string): void {
    // Every notice is also kept in the bell panel, so a toast that was missed can be read later.
    this.center.add({ title: shellNoticeTitle(type, title), text, tone: type });
    this.handler?.({ text, type, title });
  }

  info(text: string, title?: string): void {
    this.show(text, 'info', title);
  }

  success(text: string, title?: string): void {
    this.show(text, 'success', title);
  }

  warning(text: string, title?: string): void {
    this.show(text, 'warning', title);
  }

  error(text: string, title?: string): void {
    this.show(text, 'error', title);
  }
}

export function shellNoticeCssClass(type: ShellNoticeType = 'info'): string {
  switch (type) {
    case 'success':
      return 'e-toast-success';
    case 'warning':
      return 'e-toast-warning';
    case 'error':
      return 'e-toast-danger';
    default:
      return 'e-toast-info';
  }
}

export function shellNoticeTitle(type: ShellNoticeType = 'info', custom?: string): string {
  if (custom?.trim()) {
    return custom.trim();
  }
  switch (type) {
    case 'success':
      return 'สำเร็จ';
    case 'warning':
      return 'คำเตือน';
    case 'error':
      return 'ผิดพลาด';
    default:
      return 'ข้อมูล';
  }
}
