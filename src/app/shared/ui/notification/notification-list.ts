import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';
import { NotificationItemComponent, type NotificationActionEvent } from './notification-item';
import { dayHeading, groupByDay, type NotificationItem } from './notification-model';

/** List of notification rows, flat or grouped by day, with an empty message. */
@Component({
  selector: 'app-notification-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NotificationItemComponent],
  template: `
    @if (items().length === 0) {
      <p class="nl-empty">{{ emptyText() || copy().empty }}</p>
    } @else if (groups(); as list) {
      @for (group of list; track group.key) {
        <section class="nl-group">
          @if (group.heading) {
            <h3 class="nl-heading">{{ group.heading }}</h3>
          }
          <div role="list" class="nl-list">
            @for (item of group.items; track item.id; let i = $index) {
              <app-notification-item
                [item]="item"
                [index]="i"
                (opened)="opened.emit($event)"
                (linkClick)="linkClick.emit($event)"
                (actionClick)="actionClick.emit($event)"
              />
            }
          </div>
        </section>
      }
    }
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .nl-group { display: grid; gap: var(--space-1); }
    .nl-group + .nl-group { margin-top: var(--space-2); }
    .nl-heading {
      margin: 0;
      padding: var(--space-1) var(--space-3);
      color: var(--muted);
      font-size: var(--text-xs);
      font-weight: 700;
      letter-spacing: var(--tracking-label);
      text-transform: uppercase;
    }
    .nl-list { display: grid; gap: 2px; }
    .nl-empty { margin: 0; padding: var(--space-6) var(--space-3); color: var(--muted); font-size: var(--text-sm); text-align: center; }
  `,
})
export class NotificationListComponent {
  readonly items = input.required<readonly NotificationItem[]>();
  /** Group rows under "Today", "Yesterday" and dates. Needs `at` on the items. */
  readonly byDay = input(false);
  readonly emptyText = input('');

  readonly opened = output<NotificationItem>();
  readonly linkClick = output<NotificationItem>();
  readonly actionClick = output<NotificationActionEvent>();

  protected readonly copy = computed(() => {
    localeSignal();
    return { empty: t('notifEmpty') };
  });

  protected readonly groups = computed(() => {
    const locale = localeSignal();
    const items = this.items();
    if (!this.byDay()) return [{ key: 'all', heading: '', items: [...items] }];
    const now = Date.now();
    return groupByDay(items).map((group) => ({ ...group, heading: dayHeading(group.key, now, locale === 'en' ? 'en' : 'th') }));
  });
}
