import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';
import { SfButtonComponent } from '../../sf/sf-button/sf-button';
import { SfDialogComponent } from '../../sf/sf-dialog/sf-dialog';

@Component({
  selector: 'app-confirm-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfDialogComponent, SfButtonComponent],
  template: `
    <app-sf-dialog
      [visible]="visible()"
      [header]="resolvedTitle()"
      width="420px"
      (closed)="cancelled.emit()"
    >
      <p>{{ message() }}</p>
      <div footer class="confirm-actions">
        <app-sf-button [content]="resolvedCancel()" [stateMotion]="true" (clicked)="cancelled.emit()" />
        <app-sf-button [content]="resolvedConfirm()" variant="primary" [stateMotion]="true" (clicked)="confirmed.emit()" />
      </div>
    </app-sf-dialog>
  `,
  styles: `
    .confirm-actions { display: flex; justify-content: flex-end; gap: var(--space-2); margin-top: var(--space-4); }
  `,
})
export class ConfirmDialogComponent {
  readonly visible = input(false);
  readonly title = input('');
  readonly message = input('');
  readonly confirmLabel = input('');
  readonly cancelLabel = input('');
  readonly confirmed = output<void>();
  readonly cancelled = output<void>();

  protected readonly resolvedTitle = computed(() => this.title() || (localeSignal(), t('confirmOk')));
  protected readonly resolvedConfirm = computed(() => this.confirmLabel() || (localeSignal(), t('confirmOk')));
  protected readonly resolvedCancel = computed(() => this.cancelLabel() || (localeSignal(), t('confirmCancel')));
}
