import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { SfProgressBarComponent } from '../../../sf/sf-progress-bar/sf-progress-bar';
import type { NotificationActionEvent } from '../notification-item';
import { NotificationListComponent } from '../notification-list';
import { uploadPercent, unreadCount, type NotificationItem } from '../notification-model';
import { NotificationPanelComponent } from '../notification-panel';
import { notificationState } from '../notification-state';
import { localeSignal, t } from '../../../../core/i18n';

/**
 * Panel with an upload in progress above the message list: file name, a progress bar with the percent,
 * and cancel / upload another buttons. Give `loaded` and `total` (any unit) and the bar follows.
 */
@Component({
  selector: 'app-notification-panel-progress',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NotificationPanelComponent, NotificationListComponent, SfProgressBarComponent],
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
      <div panelTop class="npp-upload" role="group" [attr.aria-label]="uploadTitle()">
        <p class="npp-title">{{ uploadTitle() }}</p>
        @if (uploadText()) {
          <p class="npp-text">{{ uploadText() }}</p>
        }
        <app-sf-progress-bar [value]="percent()" tone="Info" />
        <p class="npp-percent" aria-live="polite">{{ percent() }}% {{ percentLabel() }}</p>
        <div class="npp-actions">
          <button type="button" class="e-btn e-small e-flat ui-press" (click)="cancelled.emit()">{{ cancelLabel() }}</button>
          <button type="button" class="e-btn e-small e-primary ui-press" (click)="another.emit()">{{ anotherLabel() }}</button>
        </div>
      </div>
      <app-notification-list [items]="state.items()" (opened)="onOpen($event)" (actionClick)="onAction($event)" />
    </app-notification-panel>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .npp-upload {
      display: grid;
      gap: var(--space-1-5);
      margin: var(--space-1) var(--space-3);
      padding: var(--space-3);
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-card);
      background: color-mix(in srgb, var(--primary-bright) 8%, transparent);
    }
    .npp-title { margin: 0; color: var(--ink); font-size: var(--text-sm); font-weight: 700; overflow-wrap: anywhere; }
    .npp-text, .npp-percent { margin: 0; color: var(--muted); font-size: var(--text-sm); }
    .npp-percent { font-variant-numeric: tabular-nums; }
    .npp-actions { display: flex; flex-wrap: wrap; gap: var(--space-2); }
  `,
})
export class NotificationPanelProgressComponent {
  readonly items = input.required<readonly NotificationItem[]>();
  readonly uploadTitle = input.required<string>();
  readonly uploadText = input('');
  readonly loaded = input.required<number>();
  readonly total = input.required<number>();
  readonly percentLabel = input('อัปโหลดแล้ว');
  readonly cancelLabel = input('ยกเลิก');
  readonly anotherLabel = input('อัปโหลดไฟล์อื่น');
  readonly title = input('');
  readonly footer = input<string | null>(null);
  readonly showClose = input(true);

  readonly opened = output<NotificationItem>();
  readonly action = output<NotificationActionEvent>();
  readonly cancelled = output<void>();
  readonly another = output<void>();
  readonly markAll = output<void>();
  readonly closed = output<void>();
  readonly viewAll = output<void>();

  protected readonly state = notificationState(() => this.items());
  protected readonly percent = computed(() => uploadPercent(this.loaded(), this.total()));
  protected readonly unread = computed(() => unreadCount(this.state.items()));
  protected readonly copy = computed(() => {
    localeSignal();
    return { title: t('notifTitle'), viewAll: t('notifViewAll') };
  });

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
