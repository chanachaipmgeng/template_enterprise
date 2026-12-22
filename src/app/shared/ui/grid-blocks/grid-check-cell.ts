import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';

/** Toggle for a permission cell. The mark pops each time the value changes. */
@Component({
  selector: 'app-grid-check-cell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      class="gc ui-motion ui-press"
      role="switch"
      [class.is-on]="checked()"
      [attr.aria-checked]="checked()"
      [attr.aria-label]="label() + ': ' + stateText()"
      [disabled]="disabled()"
      (click)="toggle($event)"
    >
      @for (state of [checked()]; track state) {
        <span class="gc-mark ui-pop" [class.e-icons]="true" [class.e-check]="state" [class.e-close]="!state" aria-hidden="true"></span>
      }
    </button>
  `,
  styles: `
    :host { display: inline-block; }
    .gc {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 28px;
      height: 28px;
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-pill);
      background: transparent;
      color: var(--muted);
      cursor: pointer;
    }
    .gc:hover:not(:disabled) { border-color: color-mix(in srgb, var(--primary) 50%, transparent); }
    .gc.is-on {
      border-color: transparent;
      background: color-mix(in srgb, var(--good) 18%, transparent);
      color: var(--good);
    }
    .gc:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: 2px; }
    .gc:disabled { cursor: default; opacity: 0.6; }
    .gc-mark { font-size: var(--text-xs); }
  `,
})
export class GridCheckCellComponent {
  readonly checked = input(false);
  /** Names the permission and role for screen readers. */
  readonly label = input('');
  readonly disabled = input(false);
  readonly toggled = output<boolean>();

  protected readonly stateText = computed(() => {
    localeSignal();
    return this.checked() ? t('gridPermissionOn') : t('gridPermissionOff');
  });

  protected toggle(event: Event): void {
    event.stopPropagation();
    this.toggled.emit(!this.checked());
  }
}
