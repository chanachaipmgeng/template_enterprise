import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { FilterChipsComponent, type FilterChipOption } from '../../filter-chips/filter-chips';
import type { NotificationActionEvent } from '../notification-item';
import { NotificationListComponent } from '../notification-list';
import { countByTab, filterItems, unreadCount, type NotificationItem } from '../notification-model';
import { NotificationPanelComponent } from '../notification-panel';
import { notificationState } from '../notification-state';
import { NotificationTabsComponent, type NotificationTab } from '../notification-tabs';

let nextId = 0;

/**
 * Panel with two or three tabs (for example Messages and Calls) and filter chips under them: All, Unread and
 * Mentions. An item belongs to a tab through its `tags`; the tag `mention` marks the ones that mention you.
 */
@Component({
  selector: 'app-notification-panel-chips',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NotificationPanelComponent, NotificationTabsComponent, NotificationListComponent, FilterChipsComponent],
  template: `
    <app-notification-panel
      [title]="title() || copy().title"
      [unread]="unread()"
      [showClose]="showClose()"
      footer=""
      (markAll)="onMarkAll()"
      (closed)="closed.emit()"
    >
      <app-notification-tabs panelTabs [tabs]="tabList()" [value]="activeTab()" (valueChange)="tab.set($event)" [label]="title() || copy().title" [panelId]="panelId" />
      <div panelFilters class="npc-chips">
        <app-filter-chips [options]="chipList()" [value]="chip()" (valueChange)="onChip($event)" />
      </div>
      <div role="tabpanel" [id]="panelId" [attr.aria-labelledby]="'ntab-' + panelId + '-' + activeTab()">
        @if (groupLabel() && visible().length) {
          <h3 class="npc-group">{{ groupLabel() }}</h3>
        }
        <app-notification-list [items]="visible()" (opened)="onOpen($event)" (actionClick)="onAction($event)" />
      </div>
    </app-notification-panel>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .npc-chips { padding: var(--space-2) var(--space-3) var(--space-1); }
    .npc-group {
      margin: 0;
      padding: var(--space-1) var(--space-3);
      color: var(--muted);
      font-size: var(--text-xs);
      font-weight: 700;
      letter-spacing: var(--tracking-label);
      text-transform: uppercase;
    }
  `,
})
export class NotificationPanelChipsComponent {
  readonly items = input.required<readonly NotificationItem[]>();
  readonly tabs = input.required<readonly NotificationTab[]>();
  readonly title = input('');
  readonly groupLabel = input('');
  readonly allLabel = input('ทั้งหมด');
  readonly unreadLabel = input('ยังไม่อ่าน');
  readonly mentionLabel = input('@กล่าวถึง');
  readonly showClose = input(true);

  readonly opened = output<NotificationItem>();
  readonly action = output<NotificationActionEvent>();
  readonly markAll = output<void>();
  readonly closed = output<void>();
  readonly filterChange = output<string>();

  protected readonly panelId = `np-chips-${nextId++}`;
  protected readonly tab = signal('');
  protected readonly chip = signal('all');
  private readonly state = notificationState(() => this.items());

  protected readonly copy = computed(() => {
    localeSignal();
    return { title: t('notifTitle') };
  });

  protected readonly activeTab = computed(() => this.tab() || this.tabs()[0]?.id || '');
  protected readonly tabList = computed<NotificationTab[]>(() => {
    const base = this.tabs();
    const counts = countByTab(this.state.items(), base.map((tab) => tab.id));
    return base.map((tab) => ({ ...tab, count: counts[tab.id] }));
  });

  protected readonly chipList = computed<FilterChipOption[]>(() => [
    { id: 'all', label: this.allLabel() },
    { id: 'unread', label: this.unreadLabel() },
    { id: 'mention', label: this.mentionLabel() },
  ]);

  protected readonly visible = computed(() => {
    const chip = this.chip();
    const list = filterItems(this.state.items(), { tab: this.activeTab(), unreadOnly: chip === 'unread' });
    return chip === 'mention' ? list.filter((item) => item.tags?.includes('mention')) : list;
  });

  protected readonly unread = computed(() => this.tabs().reduce((sum, tab) => sum + unreadCount(this.state.items(), tab.id), 0));

  protected onChip(id: string): void {
    this.chip.set(id);
    this.filterChange.emit(id);
  }

  protected onOpen(item: NotificationItem): void {
    this.state.markOne(item.id);
    this.opened.emit(item);
  }

  protected onAction(event: NotificationActionEvent): void {
    this.state.answer(event.item.id, event.action.label);
    this.action.emit(event);
  }

  protected onMarkAll(): void {
    this.state.markAll(this.activeTab());
    this.markAll.emit();
  }
}
