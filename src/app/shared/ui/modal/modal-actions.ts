import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';
import { SfButtonComponent } from '../../sf/sf-button/sf-button';

/**
 * Footer of a modal: an optional note on the start side (project it as content), then cancel and submit.
 * `busy` shows the spinner on the submit button and blocks a second click. Put it last inside `<app-modal>`
 * with the `footer` attribute.
 */
@Component({
  selector: 'app-modal-actions',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfButtonComponent],
  template: `
    <div class="ma">
      <p class="ma-note"><ng-content /></p>
      <div class="ma-buttons">
        @if (!hideCancel()) {
          <app-sf-button [content]="cancelText()" [disabled]="busy()" [stateMotion]="true" (clicked)="cancelled.emit()" />
        }
        <app-sf-button
          [content]="submitText()"
          [variant]="danger() ? 'danger' : 'primary'"
          [loading]="busy()"
          [disabled]="disabled() || busy()"
          [stateMotion]="true"
          (clicked)="submitted.emit()"
        />
      </div>
    </div>
  `,
  styles: `
    :host { display: block; flex: none; }
    .ma {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-2) var(--space-3);
      padding: var(--space-3) var(--space-5);
      border-top: 1px solid var(--line);
      background: var(--surface-glass-strong);
    }
    .ma-note { flex: 1 1 200px; margin: 0; color: var(--muted); font-size: var(--text-sm); }
    .ma-note:empty { display: none; }
    .ma-buttons { display: flex; gap: var(--space-2); margin-inline-start: auto; }
    @media (max-width: 640px) {
      .ma { padding: var(--space-3) var(--space-4); }
      .ma-buttons { width: 100%; }
      .ma-buttons > * { flex: 1; }
    }
  `,
})
export class ModalActionsComponent {
  readonly cancelLabel = input('');
  readonly submitLabel = input('');
  readonly busy = input(false);
  readonly disabled = input(false);
  /** Red submit button, for a step that cannot be undone. Confirm it with `ConfirmService` first. */
  readonly danger = input(false);
  readonly hideCancel = input(false);
  readonly cancelled = output<void>();
  readonly submitted = output<void>();

  protected readonly cancelText = computed(() => this.cancelLabel() || (localeSignal(), t('modalCancel')));
  protected readonly submitText = computed(() => this.submitLabel() || (localeSignal(), t('modalSave')));
}
