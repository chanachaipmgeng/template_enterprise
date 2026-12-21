import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import type { NotificationActionEvent } from '../notification-item';
import { NotificationListComponent } from '../notification-list';
import { countByTab, filterItems, unreadCount, type NotificationItem } from '../notification-model';
import { NotificationPanelComponent } from '../notification-panel';
import { notificationState } from '../notification-state';
import { NotificationTabsComponent, type NotificationTab } from '../notification-tabs';

let nextId = 0;

/**
 * Panel with tabs (All, Following, Archive by default), unread numbers, request buttons such as accept and deny,
 * mark all as read and a "view all" link. This is the panel behind the bell in the shell.
 * It keeps its own read state, and follows `items` when the parent changes them.
 */
@Component({
  selector: 'app-notification-panel-tabs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NotificationPanelComponent, NotificationTabsComponent, NotificationListComponent],
  template: `
    <app-notification-panel
      [title]="title() || copy().title"
      [unread]="unread()"
      [showClose]="showClose()"
      [footer]="footer() ?? copy().viewAll"
      (markAll)="onMarkAll()"
      (closed)="closed.emit()"
      (footerClick)="viewAll.emit()"
    >
      <app-notification-tabs panelTabs [tabs]="tabList()" [(value)]="tab" [label]="title() || copy().title" [panelId]="panelId" />
      <div role="tabpanel" [id]="panelId" [attr.aria-labelledby]="'ntab-' + panelId + '-' + tab()">
        <app-notification-list
          [items]="visible()"
          [byDay]="byDay()"
          (opened)="onOpen($event)"
          (linkClick)="linkClick.emit($event)"
          (actionClick)="onAction($event)"
        />
      </div>
    </app-notification-panel>
  `,
  styles: `
    :host { display: block; min-width: 0; }
  `,
})
export class NotificationPanelTabsComponent {
  readonly items = input.required<readonly NotificationItem[]>();
  /** Tabs with their label. Defaults to All, Following and Archive. */
  readonly tabs = input<readonly NotificationTab[] | null>(null);
  readonly title = input('');
  /** Link text at the bottom. `null` uses "View all", an empty string hides the footer. */
  readonly footer = input<string | null>(null);
  readonly showClose = input(true);
  readonly byDay = input(false);

  readonly opened = output<NotificationItem>();
  readonly linkClick = output<NotificationItem>();
  readonly action = output<NotificationActionEvent>();
  readonly markAll = output<void>();
  readonly closed = output<void>();
  readonly viewAll = output<void>();

  protected readonly panelId = `np-tabs-${nextId++}`;
  protected readonly tab = signal('all');
  private readonly state = notificationState(() => this.items());

  protected readonly copy = computed(() => {
    localeSignal();
    return { title: t('notifTitle'), viewAll: t('notifViewAll') };
  });

  protected readonly tabList = computed<NotificationTab[]>(() => {
    localeSignal();
    const base = this.tabs() ?? [
      { id: 'all', label: t('notifTabAll') },
      { id: 'following', label: t('notifTabFollowing') },
      { id: 'archive', label: t('notifTabArchive') },
    ];
    const counts = countByTab(this.state.items(), base.map((tab) => tab.id));
    return base.map((tab) => ({ ...tab, count: counts[tab.id] }));
  });

  protected readonly visible = computed(() => filterItems(this.state.items(), { tab: this.tab() }));
  protected readonly unread = computed(() => unreadCount(this.state.items()));

  protected onOpen(item: NotificationItem): void {
    this.state.markOne(item.id);
    this.opened.emit(item);
  }

  protected onAction(event: NotificationActionEvent): void {
    this.state.answer(event.item.id, event.action.label);
    this.action.emit(event);
  }

  protected onMarkAll(): void {
    this.state.markAll();
    this.markAll.emit();
  }
}
