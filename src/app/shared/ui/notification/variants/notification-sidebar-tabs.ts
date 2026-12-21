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
 * Sidebar column with several tabs (All, Focused, Others, Mentioned, Watching), a module menu and an
 * "unread only" switch. An item joins a module by having the module name in its `tags`.
 */
@Component({
  selector: 'app-notification-sidebar-tabs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NotificationPanelComponent, NotificationTabsComponent, NotificationListComponent],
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
      <app-notification-tabs panelTabs [tabs]="tabList()" [value]="activeTab()" (valueChange)="tab.set($event)" [label]="title() || copy().title" [panelId]="panelId" />
      <div panelFilters class="nst-filters">
        <label class="nst-field">
          <span class="nst-hidden">{{ moduleLabel() }}</span>
          <select class="e-input nst-select" [value]="module()" (change)="onModule($event)">
            <option value="">{{ allModulesLabel() }}</option>
            @for (name of modules(); track name) {
              <option [value]="name" [selected]="name === module()">{{ name }}</option>
            }
          </select>
        </label>
        <label class="nst-check">
          <input type="checkbox" [checked]="unreadOnly()" (change)="unreadOnly.set(!unreadOnly())" />
          <span>{{ unreadOnlyLabel() }}</span>
        </label>
      </div>
      @if (periodLabel()) {
        <p panelTop class="nst-period">{{ periodLabel() }}</p>
      }
      <div role="tabpanel" [id]="panelId" [attr.aria-labelledby]="'ntab-' + panelId + '-' + activeTab()">
        <app-notification-list [items]="visible()" (opened)="onOpen($event)" (actionClick)="onAction($event)" />
      </div>
    </app-notification-panel>
  `,
  styles: `
    :host { display: block; min-width: 0; height: 100%; }
    .nst-filters { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); padding: var(--space-2) var(--space-3) 0; }
    .nst-select { min-width: 150px; }
    .nst-check { display: inline-flex; align-items: center; gap: var(--space-2); color: var(--ink); font-size: var(--text-sm); cursor: pointer; }
    .nst-check input { accent-color: var(--primary-bright); width: 16px; height: 16px; }
    .nst-check input:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: 2px; }
    .nst-period { margin: 0; padding: var(--space-2) var(--space-3) 0; color: var(--muted); font-size: var(--text-xs); }
    .nst-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  `,
})
export class NotificationSidebarTabsComponent {
  readonly items = input.required<readonly NotificationItem[]>();
  readonly tabs = input.required<readonly NotificationTab[]>();
  readonly modules = input<readonly string[]>([]);
  readonly title = input('');
  readonly moduleLabel = input('โมดูล');
  readonly allModulesLabel = input('ทุกโมดูล');
  readonly unreadOnlyLabel = input('เฉพาะที่ยังไม่อ่าน');
  readonly periodLabel = input('');
  readonly showClose = input(true);

  readonly opened = output<NotificationItem>();
  readonly action = output<NotificationActionEvent>();
  readonly markAll = output<void>();
  readonly closed = output<void>();

  protected readonly panelId = `np-side-${nextId++}`;
  protected readonly tab = signal('');
  protected readonly module = signal('');
  protected readonly unreadOnly = signal(false);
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

  protected readonly visible = computed(() => {
    const module = this.module();
    const list = filterItems(this.state.items(), { tab: this.activeTab(), unreadOnly: this.unreadOnly() });
    return module ? list.filter((item) => item.tags?.includes(module)) : list;
  });

  protected readonly unread = computed(() => unreadCount(this.state.items()));

  protected onModule(event: Event): void {
    this.module.set((event.target as HTMLSelectElement).value);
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
