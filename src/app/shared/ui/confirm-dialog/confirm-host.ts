import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ConfirmService } from '../../../core/confirm.service';
import { localeSignal, t } from '../../../core/i18n';
import { ConfirmDialogComponent } from './confirm-dialog';

@Component({
  selector: 'app-confirm-host',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ConfirmDialogComponent],
  template: `
    <app-confirm-dialog
      [visible]="!!confirm.pending()"
      [title]="copy().title"
      [message]="confirm.pending()?.message || ''"
      [confirmLabel]="copy().confirm"
      [cancelLabel]="copy().cancel"
      (confirmed)="confirm.accept()"
      (cancelled)="confirm.dismiss()"
    />
  `,
})
export class ConfirmHostComponent {
  protected readonly confirm = inject(ConfirmService);
  protected readonly copy = computed(() => {
    localeSignal();
    const pending = this.confirm.pending();
    return {
      title: pending?.title || t('confirmOk'),
      confirm: pending?.confirmLabel || t('confirmOk'),
      cancel: pending?.cancelLabel || t('confirmCancel'),
    };
  });
}
