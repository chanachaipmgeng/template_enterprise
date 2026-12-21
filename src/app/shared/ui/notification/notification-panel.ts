import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';
import { NotificationGlyphComponent } from './notification-glyph';

/**
 * Frame for a notification list. `panel` is a floating card (dialog); `sidebar` fills the height of its column.
 * Header: title, unread number, a tools slot, mark-all and close. Then tabs, filters, the list, and a footer link.
 *
 * Slots: `[panelTools]` in the header, `[panelTabs]`, `[panelFilters]`, `[panelTop]` above the list, default for the list.
 */
@Component({
  selector: 'app-notification-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NotificationGlyphComponent],
  template: `
    <section
      class="np ui-panel ui-pop"
      [attr.data-variant]="variant()"
      [attr.role]="variant() === 'sidebar' ? 'complementary' : 'dialog'"
      [attr.aria-label]="title()"
    >
      <header class="np-head">
        <h2 class="np-title">
          {{ title() }}
          @if (unread() > 0) {
            <span class="np-unread" [attr.aria-label]="unread() + ' ' + copy().unread">{{ unread() }}</span>
          }
        </h2>
        <div class="np-tools">
          <ng-content select="[panelTools]" />
          @if (showMarkAll()) {
            <button
              type="button"
              class="np-icon ui-motion ui-press"
              [disabled]="unread() === 0"
              [attr.aria-label]="copy().markAll"
              [attr.title]="copy().markAll"
              (click)="markAll.emit()"
            >
              <app-notification-glyph name="check" />
            </button>
          }
          @if (showClose()) {
            <button type="button" class="np-icon ui-motion ui-press" [attr.aria-label]="copy().close" [attr.title]="copy().close" (click)="closed.emit()">
              <app-notification-glyph name="close" />
            </button>
          }
        </div>
      </header>
      <ng-content select="[panelTabs]" />
      <ng-content select="[panelFilters]" />
      <ng-content select="[panelTop]" />
      <div class="np-body"><ng-content /></div>
      @if (footer()) {
        <footer class="np-foot">
          <button type="button" class="np-more ui-motion ui-press" (click)="footerClick.emit()">{{ footer() }}</button>
        </footer>
      }
    </section>
  `,
  styles: `
    :host { display: block; min-width: 0; height: 100%; }
    .np { --panel-pad: 0; display: flex; flex-direction: column; gap: var(--space-1); overflow: hidden; }
    .np[data-variant='panel'] { max-width: 420px; }
    .np[data-variant='sidebar'] { height: 100%; min-height: 420px; }
    .np-head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); padding: var(--space-3) var(--space-3) var(--space-1); }
    .np-title { display: inline-flex; align-items: center; gap: var(--space-2); margin: 0; color: var(--ink); font-size: var(--text-lg); font-weight: 700; }
    .np-unread {
      min-width: 22px;
      padding: 0 var(--space-1-5);
      border-radius: var(--radius-pill);
      background: var(--primary);
      color: var(--on-primary);
      font-size: var(--text-xs);
      font-weight: 700;
      line-height: 22px;
      text-align: center;
      font-variant-numeric: tabular-nums;
    }
    .np-tools { display: inline-flex; align-items: center; gap: var(--space-1); }
    .np-icon {
      display: inline-grid;
      place-items: center;
      width: 32px;
      height: 32px;
      padding: 0;
      border: 0;
      border-radius: var(--radius-pill);
      background: transparent;
      color: var(--muted);
      font-size: var(--text-lg);
      cursor: pointer;
    }
    .np-icon:hover:not(:disabled) { background: color-mix(in srgb, var(--ink) 8%, transparent); color: var(--ink); }
    .np-icon:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: 1px; }
    .np-icon:disabled { opacity: 0.4; cursor: default; }
    .np-body { flex: 1 1 auto; min-height: 0; padding: var(--space-1) var(--space-2); overflow-y: auto; }
    .np[data-variant='panel'] .np-body { max-height: var(--np-body-max, 420px); }
    .np-foot { padding: var(--space-1) var(--space-3) var(--space-3); border-top: 1px solid var(--border-glass); }
    .np-more {
      width: 100%;
      padding: var(--space-2);
      border: 0;
      border-radius: var(--radius-nested);
      background: transparent;
      color: var(--primary-bright);
      font: inherit;
      font-size: var(--text-sm);
      font-weight: 600;
      cursor: pointer;
    }
    .np-more:hover { background: color-mix(in srgb, var(--primary-bright) 12%, transparent); }
    .np-more:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: 1px; }
  `,
})
export class NotificationPanelComponent {
  readonly title = input.required<string>();
  readonly variant = input<'panel' | 'sidebar'>('panel');
  /** Unread number shown next to the title. The mark-all button is off when it is 0. */
  readonly unread = input(0);
  readonly showMarkAll = input(true);
  readonly showClose = input(true);
  /** Text of the link at the bottom. Leave empty for no footer. */
  readonly footer = input('');

  readonly markAll = output<void>();
  readonly closed = output<void>();
  readonly footerClick = output<void>();

  protected readonly copy = computed(() => {
    localeSignal();
    return { markAll: t('notifMarkAll'), close: t('notifClose'), unread: t('notifUnread') };
  });
}
