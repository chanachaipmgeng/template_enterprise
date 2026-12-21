import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { NotificationListComponent } from '../notification-list';
import { filterItems, unreadCount, type NotificationItem } from '../notification-model';
import { NotificationPanelComponent } from '../notification-panel';
import { notificationState } from '../notification-state';

/**
 * Sidebar column of notifications grouped by day ("Today", "Yesterday", dates), with a category menu.
 * Each row can carry a quiet link such as "View details"; success and failure show in the icon and the title.
 */
@Component({
  selector: 'app-notification-sidebar-transactions',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NotificationPanelComponent, NotificationListComponent],
  template: `
    <app-notification-panel
      variant="sidebar"
      [title]="title() || copy().title"
      [unread]="unread()"
      [showClose]="showClose()"
      footer=""
      (markAll)="onMarkAll()"
      (closed)="closed.emit()"
    >
      @if (categories().length) {
        <div panelFilters class="nstr-filters">
          <label class="nstr-field">
            <span class="nstr-hidden">{{ categoryLabel() }}</span>
            <select class="e-input" [value]="category()" (change)="onCategory($event)">
              <option value="">{{ allLabel() }}</option>
              @for (name of categories(); track name) {
                <option [value]="name" [selected]="name === category()">{{ name }}</option>
              }
            </select>
          </label>
        </div>
      }
      <app-notification-list [items]="visible()" [byDay]="true" (opened)="onOpen($event)" (linkClick)="linkClick.emit($event)" />
    </app-notification-panel>
  `,
  styles: `
    :host { display: block; min-width: 0; height: 100%; }
    .nstr-filters { padding: var(--space-2) var(--space-3) 0; }
    .nstr-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  `,
})
export class NotificationSidebarTransactionsComponent {
  readonly items = input.required<readonly NotificationItem[]>();
  /** Category names. An item belongs to one through its `tags`. */
  readonly categories = input<readonly string[]>([]);
  readonly title = input('');
  readonly categoryLabel = input('หมวด');
  readonly allLabel = input('ทุกหมวด');
  readonly showClose = input(true);

  readonly opened = output<NotificationItem>();
  readonly linkClick = output<NotificationItem>();
  readonly markAll = output<void>();
  readonly closed = output<void>();

  protected readonly category = signal('');
  private readonly state = notificationState(() => this.items());

  protected readonly copy = computed(() => {
    localeSignal();
    return { title: t('notifTitle') };
  });

  protected readonly visible = computed(() => {
    const category = this.category();
    const list = filterItems(this.state.items(), { tab: 'all' });
    return category ? list.filter((item) => item.tags?.includes(category)) : list;
  });

  protected readonly unread = computed(() => unreadCount(this.state.items()));

  protected onCategory(event: Event): void {
    this.category.set((event.target as HTMLSelectElement).value);
  }

  protected onOpen(item: NotificationItem): void {
    this.state.markOne(item.id);
    this.opened.emit(item);
  }

  protected onMarkAll(): void {
    this.state.markAll();
    this.markAll.emit();
  }
}
