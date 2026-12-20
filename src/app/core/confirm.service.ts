import { Injectable, signal } from '@angular/core';
import { t } from './i18n';

export interface ConfirmRequest {
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
}

@Injectable({ providedIn: 'root' })
export class ConfirmService {
  readonly pending = signal<ConfirmRequest | null>(null);
  private resolver: ((value: boolean) => void) | null = null;

  ask(options: {
    title?: string;
    message: string;
    confirmLabel?: string;
    cancelLabel?: string;
  }): Promise<boolean> {
    this.resolver?.(false);
    this.pending.set({
      title: options.title ?? t('confirmOk'),
      message: options.message,
      confirmLabel: options.confirmLabel ?? t('confirmOk'),
      cancelLabel: options.cancelLabel ?? t('confirmCancel'),
    });
    return new Promise((resolve) => {
      this.resolver = resolve;
    });
  }

  accept(): void {
    this.finish(true);
  }

  dismiss(): void {
    this.finish(false);
  }

  private finish(value: boolean): void {
    this.pending.set(null);
    const resolve = this.resolver;
    this.resolver = null;
    resolve?.(value);
  }
}
