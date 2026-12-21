import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';
import { PersonAvatarComponent } from '../person-avatar/person-avatar';
import { formatRelativeTime } from '../relative-time';
import { NotificationGlyphComponent, TONE_GLYPH } from './notification-glyph';
import type { NotificationAction, NotificationItem } from './notification-model';

export interface NotificationActionEvent {
  item: NotificationItem;
  action: NotificationAction;
}

/**
 * One row of a notification list: avatar or icon chip, title, text, time and an unread dot.
 * Request rows show their buttons (`actions`) under the text; a quiet `link` can follow the text.
 * Put it inside a list: the host has the `listitem` role.
 */
@Component({
  selector: 'app-notification-item',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PersonAvatarComponent, NotificationGlyphComponent],
  host: { role: 'listitem', '[class.is-unread]': '!item().read' },
  template: `
    <div class="ni ui-motion ui-rise" [attr.data-tone]="tone()" [style.--i]="index()">
      <button type="button" class="ni-main ui-press" (click)="opened.emit(item())">
        <span class="ni-lead">
          @if (item().person) {
            <app-person-avatar [name]="item().person" [personId]="item().person" size="sm" />
          } @else {
            <span class="ni-chip"><app-notification-glyph [name]="glyph()" /></span>
          }
        </span>
        <span class="ni-body">
          <span class="ni-title">{{ item().title }}</span>
          @if (item().text) {
            <span class="ni-text">{{ item().text }}</span>
          }
        </span>
        <span class="ni-side">
          <time class="ni-time">{{ time() }}</time>
          @if (!item().read) {
            <span class="ni-dot" aria-hidden="true"></span>
            <span class="ni-hidden">{{ copy().unread }}</span>
          }
        </span>
      </button>
      @if (item().link) {
        <button type="button" class="ni-link" (click)="linkClick.emit(item())">{{ item().link }}</button>
      }
      @if (item().actions?.length) {
        <div class="ni-actions">
          @for (action of item().actions; track action.id) {
            <button
              type="button"
              class="e-btn e-small ui-press"
              [class.e-primary]="action.kind !== 'flat'"
              [class.e-flat]="action.kind === 'flat'"
              (click)="actionClick.emit({ item: item(), action })"
            >
              {{ action.label }}
            </button>
          }
        </div>
      }
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .ni {
      --ni-tone: var(--muted);
      display: grid;
      gap: var(--space-1);
      padding: var(--space-2) var(--space-3);
      border-radius: var(--radius-nested);
    }
    .ni:hover { background: color-mix(in srgb, var(--ink) 5%, transparent); }
    .ni[data-tone='info'] { --ni-tone: var(--primary-bright); }
    .ni[data-tone='success'] { --ni-tone: var(--good); }
    .ni[data-tone='warning'] { --ni-tone: var(--amber); }
    .ni[data-tone='error'] { --ni-tone: var(--bad); }
    .ni-main {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr) auto;
      gap: var(--space-3);
      align-items: start;
      width: 100%;
      padding: 0;
      border: 0;
      background: transparent;
      color: inherit;
      font: inherit;
      text-align: start;
      cursor: pointer;
    }
    .ni-main:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: 2px; border-radius: var(--radius-nested); }
    .ni-chip {
      display: inline-grid;
      place-items: center;
      width: 36px;
      height: 36px;
      border-radius: var(--radius-pill);
      background: color-mix(in srgb, var(--ni-tone) 18%, transparent);
      color: var(--ni-tone);
      font-size: var(--text-lg);
    }
    .ni-body { display: grid; gap: 2px; min-width: 0; }
    .ni-title { color: var(--ink); font-size: var(--text-sm); font-weight: 600; line-height: var(--leading-snug); }
    :host(.is-unread) .ni-title { font-weight: 800; }
    .ni-text { color: var(--muted); font-size: var(--text-sm); line-height: var(--leading-snug); overflow-wrap: anywhere; }
    .ni-side { display: inline-flex; align-items: center; gap: var(--space-2); }
    .ni-time { color: var(--muted); font-size: var(--text-xs); white-space: nowrap; font-variant-numeric: tabular-nums; }
    .ni-dot { width: 8px; height: 8px; border-radius: var(--radius-pill); background: var(--primary-bright); }
    .ni-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
    .ni-link {
      justify-self: start;
      margin-inline-start: calc(36px + var(--space-3));
      padding: 0;
      border: 0;
      background: transparent;
      color: var(--primary-bright);
      font: inherit;
      font-size: var(--text-sm);
      font-weight: 600;
      cursor: pointer;
    }
    .ni-link:hover { text-decoration: underline; }
    .ni-link:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: 2px; border-radius: var(--radius-nested); }
    .ni-actions { display: flex; flex-wrap: wrap; gap: var(--space-2); margin-inline-start: calc(36px + var(--space-3)); }
  `,
})
export class NotificationItemComponent {
  readonly item = input.required<NotificationItem>();
  /** Position in a list, for the staggered entrance. */
  readonly index = input(0);

  readonly opened = output<NotificationItem>();
  readonly linkClick = output<NotificationItem>();
  readonly actionClick = output<NotificationActionEvent>();

  protected readonly copy = computed(() => {
    localeSignal();
    return { unread: t('notifUnread') };
  });

  protected readonly tone = computed(() => this.item().tone ?? 'info');
  protected readonly glyph = computed(() => this.item().glyph ?? TONE_GLYPH[this.tone()]);
  protected readonly time = computed(() => {
    const item = this.item();
    localeSignal();
    return item.timeLabel ?? (item.at ? formatRelativeTime(item.at) : '');
  });
}
