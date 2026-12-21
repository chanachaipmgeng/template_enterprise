import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { localeSignal } from '../../../../core/i18n';
import { PersonAvatarComponent } from '../../person-avatar/person-avatar';
import { CalendarCardComponent } from '../calendar-card';
import { CalendarDayListComponent } from '../calendar-day-list';
import { CalendarPanelComponent } from '../calendar-panel';
import { CalendarEvent, dayLabel, eventDays, eventsOn, formatRange, startOfDay } from '../calendar-model';

const ACCENTS = ['var(--primary-bright)', 'var(--teal)', 'var(--violet)', 'var(--coral)'] as const;

/**
 * Month grid with the day's schedule beside it: time slot, title and the people invited.
 * Pick a day and the rows for that day rise in one after another.
 */
@Component({
  selector: 'app-calendar-quick-view',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CalendarCardComponent, CalendarPanelComponent, CalendarDayListComponent, PersonAvatarComponent],
  template: `
    <app-calendar-card [title]="title()" [subtitle]="subtitle()">
      <app-calendar-panel [(value)]="selected" [marked]="marked()" />
      <app-calendar-day-list [heading]="heading()" [count]="dayEvents().length">
        @for (event of dayEvents(); track event.id; let i = $index) {
          <div role="listitem" class="qv-item ui-rise" [style.--i]="i">
            <button
              type="button"
              class="qv-row ui-motion ui-lift ui-press"
              [style.--accent]="accent(i)"
              (click)="eventSelect.emit(event)"
            >
              <span class="qv-time">
                <strong>{{ event.start }}</strong>
                <span>{{ event.end }}</span>
              </span>
              <span class="qv-bar" aria-hidden="true"></span>
              <span class="qv-main">
                <span class="qv-title">{{ event.title }}</span>
                <span class="qv-slot">{{ range(event) }}</span>
                @if (event.people?.length) {
                  <span class="qv-people">
                    @for (person of event.people; track person.id) {
                      <app-person-avatar [personId]="person.id" [name]="person.name" size="xs" />
                    }
                  </span>
                }
              </span>
            </button>
          </div>
        }
      </app-calendar-day-list>
    </app-calendar-card>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .qv-row {
      display: grid;
      grid-template-columns: 44px 3px minmax(0, 1fr);
      align-items: stretch;
      gap: var(--space-3);
      width: 100%;
      padding: var(--space-2-5) var(--space-3);
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-card);
      background: color-mix(in srgb, var(--accent) 6%, var(--surface-glass-strong));
      color: var(--ink);
      text-align: start;
      cursor: pointer;
    }
    .qv-row:hover { border-color: color-mix(in srgb, var(--accent) 45%, transparent); }
    .qv-row:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
    .qv-time { display: grid; align-content: center; justify-items: end; color: var(--muted); font-size: var(--text-xs); font-variant-numeric: tabular-nums; }
    .qv-time strong { color: var(--ink); font-size: var(--text-md); }
    .qv-bar { border-radius: var(--radius-pill); background: var(--accent); }
    .qv-main { display: grid; gap: var(--space-1); min-width: 0; }
    .qv-title { color: var(--ink); font-weight: 600; }
    .qv-slot { color: var(--muted); font-size: var(--text-sm); font-variant-numeric: tabular-nums; }
    .qv-people { display: inline-flex; padding-top: var(--space-0-5); }
    .qv-people app-person-avatar + app-person-avatar { margin-inline-start: calc(var(--space-1) * -1); }
    .qv-people app-person-avatar { border-radius: var(--radius-pill); box-shadow: 0 0 0 2px var(--surface-glass-strong); }
  `,
})
export class CalendarQuickViewComponent {
  readonly title = input.required<string>();
  readonly subtitle = input('');
  readonly events = input.required<readonly CalendarEvent[]>();
  /** Selected day. */
  readonly selected = model<Date | null>(startOfDay(new Date()));

  readonly eventSelect = output<CalendarEvent>();

  protected readonly marked = computed(() => eventDays(this.events()));
  protected readonly dayEvents = computed(() => eventsOn(this.events(), this.selected()));
  protected readonly heading = computed(() => {
    const day = this.selected();
    return day ? dayLabel(day, localeSignal()) : '';
  });

  protected accent(index: number): string {
    return ACCENTS[index % ACCENTS.length]!;
  }

  protected range(event: CalendarEvent): string {
    return formatRange(event.start, event.end);
  }
}
