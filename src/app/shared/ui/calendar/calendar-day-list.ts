import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';
import { CountUpDirective } from '../../motion/count-up';

/**
 * Frame for the list beside a calendar: the selected day as a heading, the number of items,
 * rows in the default slot and an empty message. Rows should use `ui-rise` with `[style.--i]`
 * so they arrive one after another when the day changes.
 *
 * Slots: default content for the rows, `[dayHeader]` between the heading and the rows (for example progress),
 * `[dayFooter]` below the rows (for example an add button).
 */
@Component({
  selector: 'app-calendar-day-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CountUpDirective],
  template: `
    <section class="dl" [attr.aria-label]="heading()">
      <header class="dl-head">
        @for (shown of [heading()]; track shown) {
          <h4 class="dl-title ui-pop">{{ shown }}</h4>
        }
        <span class="dl-count">
          <strong [appCountUp]="count()" [countUpDuration]="500">{{ count() }}</strong>
          {{ copy().items }}
        </span>
      </header>
      <ng-content select="[dayHeader]" />
      @if (count() > 0) {
        <div class="dl-rows" role="list"><ng-content /></div>
      } @else {
        <p class="dl-empty ui-pop">{{ emptyText() || copy().empty }}</p>
      }
      <ng-content select="[dayFooter]" />
    </section>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .dl { display: grid; gap: var(--space-3); align-content: start; }
    .dl-head { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: var(--space-2); }
    .dl-title { margin: 0; color: var(--ink); font-size: var(--text-lg); font-weight: 700; }
    .dl-count { color: var(--muted); font-size: var(--text-sm); }
    .dl-count strong { color: var(--ink); font-variant-numeric: tabular-nums; }
    .dl-rows { display: grid; gap: var(--space-2); }
    .dl-empty {
      margin: 0;
      padding: var(--space-6) var(--space-3);
      border: 1px dashed var(--border-glass);
      border-radius: var(--radius-card);
      color: var(--muted);
      text-align: center;
      font-size: var(--text-sm);
    }
  `,
})
export class CalendarDayListComponent {
  /** Heading, usually the selected day written out. */
  readonly heading = input.required<string>();
  readonly count = input(0);
  readonly emptyText = input('');

  protected readonly copy = computed(() => {
    localeSignal();
    return { items: t('calItems'), empty: t('calNoItems') };
  });
}
