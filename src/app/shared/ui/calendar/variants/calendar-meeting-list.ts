import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { SfBadgeComponent } from '../../../sf/sf-badge/sf-badge';
import { SfButtonComponent } from '../../../sf/sf-button/sf-button';
import { CalendarCardComponent } from '../calendar-card';
import { CalendarDayListComponent } from '../calendar-day-list';
import { CalendarPanelComponent } from '../calendar-panel';
import {
  CalendarEvent,
  dayLabel,
  eventDays,
  eventsOn,
  formatDuration,
  minutesBetween,
  startOfDay,
} from '../calendar-model';

/**
 * Month grid with the day's meetings: start time and length, title, online badge or room, and a join button.
 * Rows rise in one after another when the day changes.
 */
@Component({
  selector: 'app-calendar-meeting-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CalendarCardComponent, CalendarPanelComponent, CalendarDayListComponent, SfBadgeComponent, SfButtonComponent],
  template: `
    <app-calendar-card [title]="title()" [subtitle]="subtitle()">
      <app-calendar-panel [(value)]="selected" [marked]="marked()" />
      <app-calendar-day-list [heading]="heading()" [count]="dayMeetings().length">
        @for (meeting of dayMeetings(); track meeting.id; let i = $index) {
          <article role="listitem" class="ml-row ui-rise ui-motion" [style.--i]="i" [class.is-online]="meeting.online">
            <div class="ml-time">
              <strong>{{ meeting.start }}</strong>
              <span>{{ length(meeting) }}</span>
            </div>
            <div class="ml-main">
              <h5 class="ml-title">{{ meeting.title }}</h5>
              <div class="ml-meta">
                @if (meeting.online) {
                  <app-sf-badge [text]="copy().online" tone="success" [pill]="true" />
                } @else if (meeting.place) {
                  <span class="ml-place">{{ meeting.place }}</span>
                }
              </div>
            </div>
            @if (meeting.online) {
              <app-sf-button
                variant="outline"
                size="small"
                [content]="copy().join"
                [stateMotion]="true"
                (clicked)="join.emit(meeting)"
              />
            }
          </article>
        }
      </app-calendar-day-list>
    </app-calendar-card>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .ml-row {
      display: grid;
      grid-template-columns: 64px minmax(0, 1fr) auto;
      align-items: center;
      gap: var(--space-3);
      padding: var(--space-3);
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-card);
      background: color-mix(in srgb, var(--surface-glass-strong) 94%, var(--primary));
    }
    .ml-row:hover { border-color: color-mix(in srgb, var(--primary) 40%, transparent); }
    .ml-row.is-online { border-inline-start: 3px solid var(--good); }
    .ml-time { display: grid; gap: var(--space-0-5); font-variant-numeric: tabular-nums; }
    .ml-time strong { color: var(--ink); font-size: var(--text-lg); line-height: 1.1; }
    .ml-time span { color: var(--muted); font-size: var(--text-xs); }
    .ml-main { display: grid; gap: var(--space-1-5); min-width: 0; }
    .ml-title { margin: 0; color: var(--ink); font-size: var(--text-md); font-weight: 600; }
    .ml-meta { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }
    .ml-meta:empty { display: none; }
    .ml-place { color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class CalendarMeetingListComponent {
  readonly title = input.required<string>();
  readonly subtitle = input('');
  readonly meetings = input.required<readonly CalendarEvent[]>();
  readonly selected = model<Date | null>(startOfDay(new Date()));

  readonly join = output<CalendarEvent>();

  protected readonly copy = computed(() => {
    localeSignal();
    return { online: t('calOnline'), join: t('calJoin'), hour: t('calHourUnit'), minute: t('calMinUnit') };
  });
  protected readonly marked = computed(() => eventDays(this.meetings()));
  protected readonly dayMeetings = computed(() => eventsOn(this.meetings(), this.selected()));
  protected readonly heading = computed(() => {
    const day = this.selected();
    return day ? dayLabel(day, localeSignal()) : '';
  });

  protected length(meeting: CalendarEvent): string {
    const copy = this.copy();
    return formatDuration(minutesBetween(meeting.start, meeting.end), { hour: copy.hour, minute: copy.minute });
  }
}
