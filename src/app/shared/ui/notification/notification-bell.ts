import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { t } from '../../../core/i18n';
import { NotificationGlyphComponent } from './notification-glyph';

/** Round bell button with an unread badge. The accessible name carries the unread number. */
@Component({
  selector: 'app-notification-bell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NotificationGlyphComponent],
  template: `
    <button
      type="button"
      class="nb ui-motion ui-press"
      aria-haspopup="dialog"
      [attr.aria-expanded]="expanded()"
      [attr.aria-label]="label()"
      [attr.title]="copy().title"
      (click)="pressed.emit()"
    >
      <app-notification-glyph name="bell" />
      @if (count() > 0) {
        <span class="tabular-nums nb-badge ui-pop" aria-hidden="true">{{ count() > 99 ? '99+' : count() }}</span>
      }
    </button>
  `,
  styles: `
    :host { display: inline-flex; }
    .nb {
      position: relative;
      display: inline-grid;
      place-items: center;
      width: 32px;
      height: 32px;
      padding: 0;
      border: 0;
      border-radius: var(--radius-pill);
      background: transparent;
      color: var(--ink);
      font-size: var(--text-lg);
      cursor: pointer;
    }
    @media (pointer: coarse) {
      .nb { width: var(--tap-min); height: var(--tap-min); }
    }
    .nb:hover { background: color-mix(in srgb, var(--ink) 8%, transparent); }
    .nb:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: 1px; }
    .nb[aria-expanded='true'] { background: color-mix(in srgb, var(--primary-bright) 16%, transparent); }
    .nb-badge {
      position: absolute;
      top: -2px;
      inset-inline-end: -2px;
      min-width: 16px;
      padding: 0 4px;
      border-radius: var(--radius-pill);
      background: var(--bad);
      color: var(--on-primary);
      font-size: var(--text-xs);
      font-weight: 700;
      line-height: 16px;
      text-align: center;
    }
  `,
})
export class NotificationBellComponent {
  readonly count = input(0);
  readonly expanded = input(false);
  readonly pressed = output<void>();

  protected readonly copy = computed(() => {
    return { title: t('notifTitle'), unread: t('notifUnread') };
  });

  protected readonly label = computed(() => {
    const { title, unread } = this.copy();
    return this.count() > 0 ? `${title} (${this.count()} ${unread})` : title;
  });
}
