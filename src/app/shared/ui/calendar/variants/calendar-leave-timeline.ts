import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { BadgeTone } from '../../badge';
import { SfBadgeComponent } from '../../../sf/sf-badge/sf-badge';
import { CalendarCardComponent } from '../calendar-card';
import { CalendarPanelComponent } from '../calendar-panel';
import {
  CalendarLeave,
  LeaveStatus,
  dayKey,
  groupByMonth,
  monthLabel,
  sameDay,
  shortDate,
  startOfDay,
} from '../calendar-model';

interface TimelineRow {
  leave: CalendarLeave;
  index: number;
  range: string;
  tone: BadgeTone;
  statusText: string;
  active: boolean;
}

const TONES: Record<LeaveStatus, BadgeTone> = { approved: 'success', pending: 'warning', rejected: 'danger' };

/**
 * Month grid beside a timeline of leave entries grouped by month. Each entry has a node colored by status,
 * a date range, the leave type and a status badge. The line draws down and the entries rise in order;
 * choosing a day on the grid highlights the entry that covers it.
 */
@Component({
  selector: 'app-calendar-leave-timeline',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CalendarCardComponent, CalendarPanelComponent, SfBadgeComponent],
  template: `
    <app-calendar-card [title]="title()" [subtitle]="subtitle()">
      <app-calendar-panel [(value)]="selected" [marked]="marked()" />
      <div class="lt">
        @for (group of groups(); track group.key) {
          <section class="lt-group">
            <h4 class="lt-month">{{ group.label }}</h4>
            <ol class="lt-list">
              @for (row of group.rows; track row.leave.id) {
                <li
                  class="lt-row ui-rise ui-motion"
                  [style.--i]="row.index"
                  [class.is-active]="row.active"
                  [attr.data-status]="row.leave.status"
                >
                  <span class="lt-node" aria-hidden="true"></span>
                  <div class="lt-main">
                    <div class="lt-line1">
                      <strong class="lt-date">{{ row.range }}</strong>
                      <app-sf-badge [text]="row.statusText" [tone]="row.tone" />
                    </div>
                    <span class="lt-type">{{ row.leave.type }}</span>
                    @if (row.leave.note) {
                      <span class="lt-note">{{ row.leave.note }}</span>
                    }
                  </div>
                </li>
              }
            </ol>
          </section>
        }
      </div>
    </app-calendar-card>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .lt { display: grid; gap: var(--space-4); min-width: 0; }
    .lt-group { display: grid; gap: var(--space-2); }
    .lt-month { margin: 0; color: var(--muted); font-size: var(--text-sm); font-weight: 700; letter-spacing: var(--tracking-label); }
    .lt-list { position: relative; display: grid; gap: var(--space-2); margin: 0; padding: 0; list-style: none; }
    .lt-list::before {
      content: '';
      position: absolute;
      inset-block: 10px;
      inset-inline-start: 7px;
      width: 2px;
      border-radius: var(--radius-pill);
      background: var(--border-glass);
      transform-origin: top;
      animation: lt-draw calc(var(--ui-dur) * 4) var(--ui-ease) both;
    }
    @keyframes lt-draw {
      from { transform: scaleY(0); }
      to { transform: scaleY(1); }
    }
    .lt-row {
      --node: var(--muted);
      position: relative;
      display: grid;
      grid-template-columns: 16px minmax(0, 1fr);
      gap: var(--space-3);
      padding: var(--space-2) var(--space-3) var(--space-2) 0;
      border-radius: var(--radius-card);
    }
    .lt-row[data-status='approved'] { --node: var(--good); }
    .lt-row[data-status='pending'] { --node: var(--amber); }
    .lt-row[data-status='rejected'] { --node: var(--bad); }
    .lt-node {
      width: 16px;
      height: 16px;
      margin-top: var(--space-0-5);
      border: 3px solid var(--surface-glass-strong);
      border-radius: var(--radius-pill);
      background: var(--node);
      box-shadow: 0 0 0 1px var(--node);
    }
    .lt-main { display: grid; gap: var(--space-1); min-width: 0; padding: var(--space-1) var(--space-2); border-radius: var(--radius-sm); }
    .lt-row.is-active .lt-main {
      background: color-mix(in srgb, var(--node) 14%, transparent);
      box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--node) 40%, transparent);
    }
    .lt-line1 { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); }
    .lt-date { color: var(--ink); font-variant-numeric: tabular-nums; }
    .lt-type { color: var(--ink); font-size: var(--text-md); }
    .lt-note { color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class CalendarLeaveTimelineComponent {
  readonly title = input.required<string>();
  readonly subtitle = input('');
  readonly leaves = input.required<readonly CalendarLeave[]>();
  readonly selected = model<Date | null>(startOfDay(new Date()));

  /** Every day covered by a leave, so ranges show a dot on each day. */
  protected readonly marked = computed(() => {
    const days = new Set<string>();
    for (const leave of this.leaves()) {
      for (const day of daysOf(leave)) days.add(dayKey(day));
    }
    return days as ReadonlySet<string>;
  });

  protected readonly groups = computed(() => {
    const locale = localeSignal();
    const selected = this.selected();
    const status: Record<LeaveStatus, string> = {
      approved: t('calLeaveApproved'),
      pending: t('calLeavePending'),
      rejected: t('calLeaveRejected'),
    };
    let index = 0;
    return groupByMonth(this.leaves()).map((group) => ({
      key: group.key,
      label: monthLabel(group.month, locale),
      rows: group.items.map<TimelineRow>((leave) => ({
        leave,
        index: index++,
        range: leave.endDate && !sameDay(leave.date, leave.endDate)
          ? `${shortDate(leave.date, locale)} – ${shortDate(leave.endDate, locale)}`
          : shortDate(leave.date, locale),
        tone: TONES[leave.status],
        statusText: status[leave.status],
        active: !!selected && daysOf(leave).some((day) => sameDay(day, selected)),
      })),
    }));
  });
}

function daysOf(leave: CalendarLeave): Date[] {
  const first = startOfDay(leave.date);
  const last = leave.endDate ? startOfDay(leave.endDate) : first;
  const days: Date[] = [];
  for (let day = first; day.getTime() <= last.getTime() && days.length < 62; day = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1)) {
    days.push(day);
  }
  return days;
}
