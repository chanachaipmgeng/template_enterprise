import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';

/**
 * One row of a list. Put it inside `app-list` (the host has the `listitem` role).
 *
 * Text comes from inputs: `title`, `meta` (time, date or code at the end of the title line), `subtitle` and
 * `description`. Slots: `lead` (avatar, tile, checkbox), `afterTitle` (a badge), `trail` (actions, amount)
 * and the default slot for extra content under the text.
 * `unread` makes the title bold and adds a dot, `selected` tints the row, and `interactive` turns the title
 * into a button that emits `activated`.
 */
@Component({
  selector: 'app-list-row',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'listitem' },
  template: `
    <div
      class="lr ui-motion ui-rise"
      [style.--i]="index()"
      [class.is-selected]="selected()"
      [class.is-unread]="unread()"
      [class.is-grabbed]="grabbed()"
      [class.is-over]="dropTarget()"
      [class.is-compact]="compact()"
      [style.--lr-lines]="lines()"
    >
      <div class="lr-lead"><ng-content select="[lead]" /></div>
      <div class="lr-body">
        <div class="lr-head">
          @if (title()) {
            @if (interactive()) {
              <button type="button" class="lr-title lr-link" (click)="activated.emit()">{{ title() }}</button>
            } @else {
              <span class="lr-title">{{ title() }}</span>
            }
          }
          @if (unread()) {
            <span class="lr-dot" aria-hidden="true"></span>
            <span class="ui-visually-hidden">{{ newLabel() }}</span>
          }
          <ng-content select="[afterTitle]" />
          @if (meta()) {
            <span class="lr-meta">{{ meta() }}</span>
          }
        </div>
        @if (subtitle()) {
          <p class="lr-sub">{{ subtitle() }}</p>
        }
        @if (description()) {
          <p class="lr-desc">{{ description() }}</p>
        }
        <ng-content />
      </div>
      <div class="lr-trail"><ng-content select="[trail]" /></div>
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    /* A row menu opens inside this row, and each row is its own stacking context. Lift the focused row above its neighbours. */
    :host(:focus-within) { position: relative; z-index: 5; }
    .lr {
      display: flex;
      gap: var(--space-3);
      align-items: flex-start;
      padding: var(--space-3);
      border-inline-start: 3px solid transparent;
      border-radius: var(--radius-nested);
    }
    :host(:not(:last-child)) .lr { margin-block-end: 1px; box-shadow: 0 1px 0 var(--border-glass); }
    .lr.is-compact { padding-block: var(--space-2); }
    .lr:hover { background: color-mix(in srgb, var(--ink) 5%, transparent); }
    .lr.is-selected {
      border-inline-start-color: var(--primary-bright);
      background: color-mix(in srgb, var(--primary-bright) 12%, transparent);
    }
    .lr.is-grabbed {
      background: var(--surface-glass-strong);
      box-shadow: var(--shadow-floating);
      transform: scale(1.01);
    }
    .lr.is-over { box-shadow: inset 0 2px 0 var(--primary-bright); }
    .lr-lead, .lr-trail { display: flex; flex: none; gap: var(--space-2); align-items: center; align-self: center; }
    .lr-lead:empty, .lr-trail:empty { display: none; }
    .lr-body { display: grid; flex: 1 1 0; gap: 2px; min-width: 0; }
    .lr-head { display: flex; gap: var(--space-2); align-items: center; min-width: 0; }
    .lr-title {
      min-width: 0;
      overflow: hidden;
      color: var(--ink);
      font-size: var(--text-md);
      font-weight: 600;
      line-height: var(--leading-snug);
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .lr.is-unread .lr-title { font-weight: 800; }
    .lr-link {
      padding: 0;
      border: 0;
      background: transparent;
      font-family: inherit;
      text-align: start;
      cursor: pointer;
    }
    .lr-link:hover { color: var(--primary-bright); }
    .lr-link:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: 2px; border-radius: var(--radius-sm); }
    .lr-dot { flex: none; width: 8px; height: 8px; border-radius: var(--radius-pill); background: var(--primary-bright); }
    .lr-meta {
      flex: none;
      margin-inline-start: auto;
      color: var(--muted);
      font-size: var(--text-xs);
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }
    .lr-sub, .lr-desc { margin: 0; color: var(--muted); font-size: var(--text-sm); line-height: var(--leading-snug); }
    .lr.is-unread .lr-sub { color: var(--ink); }
    .lr-desc {
      display: -webkit-box;
      overflow: hidden;
      overflow-wrap: anywhere;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: var(--lr-lines, 2);
      line-clamp: var(--lr-lines, 2);
    }
    @media (pointer: coarse) {
      .lr { padding-block: var(--space-4); }
    }
  `,
})
export class ListRowComponent {
  readonly title = input('');
  readonly meta = input('');
  readonly subtitle = input('');
  readonly description = input('');
  /** Position in the list, for the staggered entrance. */
  readonly index = input(0);
  readonly selected = input(false);
  readonly unread = input(false);
  /** The title is a button. */
  readonly interactive = input(false);
  readonly compact = input(false);
  /** Row is picked up for reordering. */
  readonly grabbed = input(false);
  /** Row is where a dragged row would land. */
  readonly dropTarget = input(false);
  /** Lines of description to show before the text is cut. */
  readonly lines = input(2);

  readonly activated = output<void>();

  protected readonly newLabel = computed(() => {
    localeSignal();
    return t('listNew');
  });
}
