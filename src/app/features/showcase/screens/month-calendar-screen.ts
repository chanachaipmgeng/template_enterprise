import { ChangeDetectionStrategy, Component, computed, inject, signal, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { localeSignal, t, type MessageKey } from '../../../core/i18n';
import { ShellNotice } from '../../../core/shell-notice';
import {
  CalendarDayListComponent,
  FormFieldComponent,
  HeaderTabsNavComponent,
  ModalActionsComponent,
  ModalComponent,
  ModalFormComponent,
  PersonAvatarComponent,
  StatusBadgeComponent,
  dayKey,
  dayLabel,
  monthLabel,
  startOfDay,
  toneVar,
  type HeaderAction,
  type HeaderActionEvent,
  type HeaderTab,
} from '../../../shared/ui';
import type { Tone } from '../../../shared/ui/tone';
import { sampleMonthCalendar } from './month-calendar-data';
import {
  MONTH_CAL_KINDS,
  MONTH_CAL_VIEWS,
  addDays,
  agendaEvents,
  awayOn,
  cellPreview,
  dayDiff,
  deadlinesInWeek,
  draftIssues,
  endTime,
  eventRoute,
  eventsInMonth,
  eventsOfKinds,
  eventsOnDay,
  groupAgenda,
  monthGrid,
  nextEvent,
  parseDay,
  shiftMonth,
  toggleKind,
  weekEvents,
  type AgendaWhen,
  type MonthCalDraft,
  type MonthCalEvent,
  type MonthCalField,
  type MonthCalKind,
  type MonthCalView,
} from './month-calendar-model';

const KIND_KEY: Record<MonthCalKind, MessageKey> = {
  meeting: 'monthCalKindMeeting',
  training: 'monthCalKindTraining',
  deadline: 'monthCalKindDeadline',
  payroll: 'monthCalKindPayroll',
  leave: 'monthCalKindLeave',
  review: 'monthCalKindReview',
};

const KIND_TONE: Record<MonthCalKind, Tone> = {
  meeting: 'primary',
  training: 'teal',
  deadline: 'coral',
  payroll: 'amber',
  leave: 'violet',
  review: 'cyan',
};

const KIND_BADGE: Record<MonthCalKind, 'primary' | 'teal' | 'coral' | 'warning' | 'violet' | 'info'> = {
  meeting: 'primary',
  training: 'teal',
  deadline: 'coral',
  payroll: 'warning',
  leave: 'violet',
  review: 'info',
};

const VIEW_KEY: Record<MonthCalView, MessageKey> = {
  month: 'monthCalViewMonth',
  agenda: 'monthCalViewAgenda',
};

let nextId = 1;

@Component({
  selector: 'app-showcase-month-calendar-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CalendarDayListComponent,
    FormFieldComponent,
    HeaderTabsNavComponent,
    ModalActionsComponent,
    ModalComponent,
    ModalFormComponent,
    PersonAvatarComponent,
    StatusBadgeComponent,
  ],
  template: `
    <section class="mc">
      <app-header-tabs-nav
        [title]="copy().title"
        [tabs]="tabs()"
        [(tab)]="view"
        [actions]="actions()"
        (action)="onHeader($event)"
      />
      <p class="mc-lead">{{ summary() }}</p>

      @if (viewId() === 'month') {
        <div class="mc-split">
          <div class="mc-board ui-panel ui-rise">
            <header class="mc-board-head">
              <div>
                <h3>{{ monthTitle() }}</h3>
                <p class="ui-note">{{ monthCount() }}</p>
              </div>
              <div class="mc-nav">
                <button type="button" class="e-btn ui-press" (click)="moveMonth(-1)">{{ copy().prev }}</button>
                <button type="button" class="e-btn ui-press" (click)="goToday()">{{ copy().today }}</button>
                <button type="button" class="e-btn ui-press" (click)="moveMonth(1)">{{ copy().next }}</button>
              </div>
            </header>

            <div class="mc-weekdays" aria-hidden="true">
              @for (label of weekdays(); track label) {
                <span>{{ label }}</span>
              }
            </div>
            <div class="mc-grid" role="grid" [attr.aria-label]="monthTitle()">
              @for (cell of cells(); track cell.key) {
                <button
                  type="button"
                  class="mc-day ui-motion ui-focus"
                  role="gridcell"
                  [class.is-out]="!cell.inMonth"
                  [class.is-today]="cell.today"
                  [class.is-selected]="cell.key === selectedKey()"
                  [attr.aria-pressed]="cell.key === selectedKey()"
                  [attr.aria-current]="cell.today ? 'date' : null"
                  [attr.aria-label]="dayAria(cell.date, cell.events.length)"
                  (click)="pickDay(cell.date)"
                >
                  <span class="mc-day-top">
                    <span class="tabular-nums mc-num">{{ cell.date.getDate() }}</span>
                    @if (cell.today) {
                      <span class="mc-today">{{ copy().todayMark }}</span>
                    }
                  </span>
                  @for (event of preview(cell.events).shown; track event.id) {
                    <span class="mc-chip truncate" [style.--chip]="kindColor(event.kind)">{{ event.title }}</span>
                  }
                  @if (preview(cell.events).extra) {
                    <span class="mc-more">{{ moreLabel(preview(cell.events).extra) }}</span>
                  }
                </button>
              }
            </div>

            <div class="mc-legend" role="group" [attr.aria-label]="copy().legend">
              @for (kind of kinds; track kind) {
                <button
                  type="button"
                  class="mc-kind ui-press"
                  [attr.aria-pressed]="kindsOn().has(kind)"
                  [style.--chip]="kindColor(kind)"
                  (click)="toggleFilter(kind)"
                >
                  <span class="mc-swatch" aria-hidden="true"></span>
                  {{ kindLabel(kind) }}
                </button>
              }
            </div>
          </div>

          <aside class="mc-side ui-panel">
            @for (key of [selectedKey()]; track key) {
              <div class="mc-daypane ui-rise">
                <app-calendar-day-list
                  [heading]="selectedHeading()"
                  [count]="dayEvents().length"
                  [emptyText]="copy().dayEmpty"
                >
                  @for (event of dayEvents(); track event.id; let i = $index) {
                    <div role="listitem" class="ui-rise" [style.--i]="i">
                      <button type="button" class="mc-event ui-motion ui-press" (click)="openEvent(event)">
                        <span class="tabular-nums mc-time">
                          <strong>{{ event.start }}</strong>
                          <span>{{ eventEnd(event) }}</span>
                        </span>
                        <span class="mc-bar" [style.--chip]="kindColor(event.kind)" aria-hidden="true"></span>
                        <span class="mc-event-main">
                          <span class="mc-event-title">{{ event.title }}</span>
                          <span class="mc-event-meta">
                            @if (event.place) {
                              <span class="ui-note">{{ event.place }}</span>
                            }
                            <app-status-badge [label]="kindLabel(event.kind)" [tone]="kindBadge(event.kind)" />
                          </span>
                        </span>
                      </button>
                    </div>
                  }
                </app-calendar-day-list>

                <section class="mc-block">
                  <h4>{{ copy().away }}</h4>
                  @if (away().length === 0) {
                    <p class="ui-note">{{ copy().awayEmpty }}</p>
                  } @else {
                    <ul class="mc-people">
                      @for (event of away(); track event.id; let i = $index) {
                        <li class="ui-rise" [style.--i]="i">
                          <button type="button" class="mc-person ui-motion ui-press" (click)="openRoute('/portal')">
                            <app-person-avatar [name]="event.person || event.title" size="sm" />
                            <span>
                              <strong>{{ event.person || event.title }}</strong>
                              <span class="ui-note">{{ event.title }}</span>
                            </span>
                          </button>
                        </li>
                      }
                    </ul>
                  }
                </section>

                <section class="mc-block">
                  <h4>{{ copy().deadlines }}</h4>
                  @if (deadlines().length === 0) {
                    <p class="ui-note">{{ copy().deadlinesEmpty }}</p>
                  } @else {
                    <ul class="mc-deadlines">
                      @for (event of deadlines(); track event.id; let i = $index) {
                        <li class="ui-rise" [style.--i]="i">
                          <button type="button" class="mc-deadline ui-motion ui-press" (click)="openEvent(event)">
                            <span class="tabular-nums">{{ shortDay(event.date) }}</span>
                            <span class="truncate">{{ event.title }}</span>
                          </button>
                        </li>
                      }
                    </ul>
                  }
                </section>
              </div>
            }
          </aside>
        </div>
      } @else {
        <div class="mc-agenda ui-panel ui-rise">
          <header class="mc-board-head">
            <div>
              <h3>{{ copy().agendaTitle }}</h3>
              <p class="ui-note">{{ agendaLead() }}</p>
            </div>
            <div class="mc-nav" role="group" [attr.aria-label]="copy().agendaWhen">
              <button
                type="button"
                class="e-btn ui-press"
                [class.e-primary]="agendaWhen() === 'upcoming'"
                [attr.aria-pressed]="agendaWhen() === 'upcoming'"
                (click)="agendaWhen.set('upcoming')"
              >
                {{ copy().upcoming }}
              </button>
              <button
                type="button"
                class="e-btn ui-press"
                [class.e-primary]="agendaWhen() === 'past'"
                [attr.aria-pressed]="agendaWhen() === 'past'"
                (click)="agendaWhen.set('past')"
              >
                {{ copy().past }}
              </button>
            </div>
          </header>

          @if (agenda().length === 0) {
            <p class="mc-empty ui-rise">{{ copy().agendaEmpty }}</p>
          } @else {
            @for (group of agenda(); track group.key; let g = $index) {
              <section class="mc-agenda-day ui-rise" [style.--i]="g">
                <header class="mc-agenda-date">
                  <strong class="tabular-nums">{{ group.date.getDate() }}</strong>
                  <span>{{ agendaWeekday(group.date) }}</span>
                  <span class="ui-note">{{ relativeDay(group.date) }}</span>
                </header>
                <div class="mc-agenda-rows">
                  @for (event of group.items; track event.id; let i = $index) {
                    <button
                      type="button"
                      class="mc-event ui-motion ui-press ui-rise"
                      [style.--i]="i"
                      (click)="openAgenda(event)"
                    >
                      <span class="tabular-nums mc-time">
                        <strong>{{ event.start }}</strong>
                        <span>{{ eventEnd(event) }}</span>
                      </span>
                      <span class="mc-bar" [style.--chip]="kindColor(event.kind)" aria-hidden="true"></span>
                      <span class="mc-event-main">
                        <span class="mc-event-title">{{ event.title }}</span>
                        <span class="mc-event-meta">
                          @if (event.place) {
                            <span class="ui-note">{{ event.place }}</span>
                          }
                          <app-status-badge [label]="kindLabel(event.kind)" [tone]="kindBadge(event.kind)" />
                        </span>
                      </span>
                    </button>
                  }
                </div>
              </section>
            }
          }
        </div>
      }
    </section>

    <app-modal #createModal [title]="copy().createTitle" [(open)]="createOpen" size="md">
      @if (createModal.mounted()) {
        <app-modal-form>
          <app-form-field controlId="mc-title" [label]="copy().fieldTitle" [required]="true" [error]="fieldError('title')">
            <input id="mc-title" class="e-input" [value]="draftTitle()" (input)="draftTitle.set(read($event))" />
          </app-form-field>
          <div class="mc-form-row">
            <app-form-field controlId="mc-kind" [label]="copy().fieldKind" [required]="true" [error]="fieldError('kind')">
              <select id="mc-kind" class="e-input" [value]="draftKind()" (change)="draftKind.set(read($event))">
                @for (kind of kinds; track kind) {
                  <option [value]="kind">{{ kindLabel(kind) }}</option>
                }
              </select>
            </app-form-field>
            <app-form-field controlId="mc-date" [label]="copy().fieldDate" [required]="true" [error]="fieldError('date')">
              <input id="mc-date" class="e-input" type="date" [value]="draftDate()" (input)="draftDate.set(read($event))" />
            </app-form-field>
          </div>
          <div class="mc-form-row">
            <app-form-field controlId="mc-start" [label]="copy().fieldStart" [required]="true" [error]="fieldError('start')">
              <input id="mc-start" class="e-input" type="time" [value]="draftStart()" (input)="draftStart.set(read($event))" />
            </app-form-field>
            <app-form-field controlId="mc-hours" [label]="copy().fieldHours" [required]="true" [error]="fieldError('hours')">
              <input
                id="mc-hours"
                class="e-input"
                type="number"
                min="0.5"
                max="12"
                step="0.5"
                [value]="draftHours()"
                (input)="draftHours.set(read($event))"
              />
            </app-form-field>
          </div>
        </app-modal-form>
      }
      <app-modal-actions
        footer
        [cancelLabel]="copy().cancel"
        [submitLabel]="copy().save"
        (cancelled)="createOpen.set(false)"
        (submitted)="saveEvent()"
      />
    </app-modal>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .mc { display: grid; gap: var(--space-4); min-width: 0; }
    .mc-lead { margin: 0; color: var(--muted); font-size: var(--text-sm); }
    .mc-split {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(18rem, 24rem);
      gap: var(--space-4);
      align-items: start;
      min-width: 0;
    }
    .mc-board, .mc-side, .mc-agenda { min-width: 0; --panel-pad: var(--space-5); }
    .mc-board-head {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: var(--space-3);
      align-items: start;
      margin-bottom: var(--space-4);
    }
    .mc-board-head h3, .mc-block h4 { margin: 0; font-size: var(--text-lg); }
    .mc-block h4 { font-size: var(--text-md); }
    .mc-nav { display: flex; flex-wrap: wrap; gap: var(--space-2); }
    .mc-weekdays, .mc-grid { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: var(--space-1-5); }
    .mc-weekdays { margin-bottom: var(--space-2); color: var(--muted); font-size: var(--text-xs); text-align: center; }
    .mc-day {
      display: grid;
      align-content: start;
      gap: var(--space-1-5);
      min-width: 0;
      min-height: 6.25rem;
      padding: var(--space-2);
      border: 1px solid transparent;
      border-radius: var(--radius-card);
      background: transparent;
      color: inherit;
      text-align: start;
      cursor: pointer;
    }
    .mc-day:hover { background: color-mix(in srgb, var(--primary-bright) 8%, transparent); }
    .mc-day.is-selected {
      border-color: color-mix(in srgb, var(--primary-bright) 45%, transparent);
      background: color-mix(in srgb, var(--primary-bright) 14%, transparent);
    }
    .mc-day.is-out { color: var(--muted); }
    .mc-day-top { display: flex; justify-content: space-between; gap: var(--space-1); align-items: center; }
    .mc-num { font-weight: 700; }
    .mc-today { color: var(--primary-bright); font-size: var(--text-xs); font-weight: 700; }
    .mc-chip, .mc-more {
      display: block;
      min-width: 0;
      padding: var(--space-0-5) var(--space-1-5);
      border-radius: var(--radius-xs);
      background: color-mix(in srgb, var(--chip) 16%, transparent);
      color: var(--ink);
      font-size: var(--text-xs);
      line-height: var(--leading-tight);
    }
    .mc-more { background: transparent; color: var(--muted); }
    .mc-legend { display: flex; flex-wrap: wrap; gap: var(--space-2); margin-top: var(--space-4); }
    .mc-kind {
      display: inline-flex;
      align-items: center;
      gap: var(--space-1-5);
      padding: var(--space-1-5) var(--space-2-5);
      border: 1px solid var(--line);
      border-radius: var(--radius-pill);
      background: transparent;
      color: var(--ink);
      cursor: pointer;
    }
    .mc-kind[aria-pressed='false'] { color: var(--muted); }
    .mc-swatch { width: 0.55rem; height: 0.55rem; border-radius: var(--radius-pill); background: var(--chip); }
    .mc-daypane, .mc-side { display: grid; gap: var(--space-5); align-content: start; }
    .mc-event {
      display: grid;
      grid-template-columns: 3.75rem 3px minmax(0, 1fr);
      gap: var(--space-3);
      align-items: center;
      width: 100%;
      padding: var(--space-3);
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-card);
      background: color-mix(in srgb, var(--surface-glass-strong) 94%, var(--primary));
      color: inherit;
      text-align: start;
      cursor: pointer;
    }
    .mc-event:hover { border-color: color-mix(in srgb, var(--primary) 40%, transparent); }
    .mc-time { display: grid; gap: var(--space-0-5); color: var(--muted); font-size: var(--text-xs); }
    .mc-time strong { color: var(--ink); font-size: var(--text-md); line-height: var(--leading-tight); }
    .mc-bar { align-self: stretch; border-radius: var(--radius-pill); background: var(--chip); }
    .mc-event-main { display: grid; gap: var(--space-1-5); min-width: 0; justify-items: start; }
    .mc-event-title { font-weight: 600; font-size: var(--text-md); }
    .mc-event-meta { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); min-width: 0; }
    .mc ::ng-deep app-status-badge .e-badge {
      display: inline-flex;
      align-items: center;
      height: auto;
      min-height: 0;
      padding: var(--space-1) var(--space-2);
      font-size: var(--text-xs);
      line-height: var(--leading-tight);
      letter-spacing: var(--tracking-label);
    }
    .mc-block { display: grid; gap: var(--space-3); }
    .mc-people, .mc-deadlines { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-2); }
    .mc-person, .mc-deadline {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      width: 100%;
      padding: var(--space-2-5) var(--space-3);
      border: 1px solid transparent;
      border-radius: var(--radius-card);
      background: transparent;
      color: inherit;
      text-align: start;
      cursor: pointer;
    }
    .mc-person span, .mc-deadline { min-width: 0; }
    .mc-person span { display: grid; gap: var(--space-0-5); }
    .mc-deadline { justify-content: space-between; }
    .mc-agenda-day { display: grid; grid-template-columns: 6.5rem minmax(0, 1fr); gap: var(--space-4); margin-top: var(--space-4); }
    .mc-agenda-date { display: grid; align-content: start; gap: var(--space-1); }
    .mc-agenda-date strong { font-size: var(--text-xl); }
    .mc-agenda-rows { display: grid; gap: var(--space-2); min-width: 0; }
    .mc-empty { margin: var(--space-4) 0 0; color: var(--muted); }
    .mc-form-row { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-3); }
    @media (max-width: 900px) {
      .mc-split { grid-template-columns: minmax(0, 1fr); }
      .mc-board, .mc-side, .mc-agenda { --panel-pad: var(--space-4); }
      .mc-day { min-height: 4.5rem; padding: var(--space-1-5); }
      .mc-today { font-size: var(--text-xs); }
      .mc-agenda-day { grid-template-columns: minmax(0, 1fr); }
      .mc-event { grid-template-columns: 3.5rem 3px minmax(0, 1fr); padding: var(--space-2-5); }
      .mc-form-row { grid-template-columns: minmax(0, 1fr); }
    }
  `,
})
export class ShowcaseMonthCalendarScreen {
  private readonly notice = inject(ShellNotice);
  private readonly router = inject(Router);
  private readonly createModal = viewChild<ModalComponent>('createModal');

  private readonly today = startOfDay(new Date());
  protected readonly kinds = MONTH_CAL_KINDS;
  protected readonly events = signal<MonthCalEvent[]>(sampleMonthCalendar(this.today));
  protected readonly view = signal<string>('month');
  protected readonly month = signal(new Date(this.today.getFullYear(), this.today.getMonth(), 1));
  protected readonly selected = signal(this.today);
  protected readonly kindsOn = signal<ReadonlySet<MonthCalKind>>(new Set(MONTH_CAL_KINDS));
  protected readonly agendaWhen = signal<AgendaWhen>('upcoming');
  protected readonly createOpen = signal(false);
  protected readonly draftTitle = signal('');
  protected readonly draftKind = signal<string>('meeting');
  protected readonly draftDate = signal(dayKey(this.today));
  protected readonly draftStart = signal('10:00');
  protected readonly draftHours = signal('1');
  protected readonly tried = signal(false);

  protected readonly copy = computed(() => (localeSignal(), {
    title: t('monthCalTitle'),
    prev: t('monthCalPrev'),
    today: t('monthCalToday'),
    next: t('monthCalNext'),
    todayMark: t('monthCalTodayMark'),
    legend: t('monthCalLegend'),
    away: t('monthCalAway'),
    awayEmpty: t('monthCalAwayEmpty'),
    deadlines: t('monthCalDeadlines'),
    deadlinesEmpty: t('monthCalDeadlinesEmpty'),
    dayEmpty: t('monthCalDayEmpty'),
    agendaTitle: t('monthCalAgendaTitle'),
    agendaWhen: t('monthCalAgendaWhen'),
    upcoming: t('monthCalUpcoming'),
    past: t('monthCalPast'),
    agendaEmpty: t('monthCalAgendaEmpty'),
    createTitle: t('monthCalCreateTitle'),
    fieldTitle: t('monthCalFieldTitle'),
    fieldKind: t('monthCalFieldKind'),
    fieldDate: t('monthCalFieldDate'),
    fieldStart: t('monthCalFieldStart'),
    fieldHours: t('monthCalFieldHours'),
    cancel: t('monthCalCancel'),
    save: t('monthCalSave'),
    required: t('monthCalRequired'),
  }));

  protected readonly tabs = computed<HeaderTab[]>(() => {
    localeSignal();
    return MONTH_CAL_VIEWS.map((id) => ({ id, label: t(VIEW_KEY[id]) }));
  });

  protected readonly actions = computed<HeaderAction[]>(() => (localeSignal(), [
    { id: 'create', label: t('monthCalCreate'), variant: 'primary', icon: 'e-icons e-plus' },
  ]));

  private readonly visible = computed(() => eventsOfKinds(this.events(), this.kindsOn()));

  protected readonly cells = computed(() => monthGrid(this.month(), this.today, this.visible()));
  protected readonly selectedKey = computed(() => dayKey(this.selected()));
  protected readonly dayEvents = computed(() => eventsOnDay(this.visible(), this.selected()));
  protected readonly away = computed(() => awayOn(this.visible(), this.selected()));
  protected readonly deadlines = computed(() => deadlinesInWeek(this.visible(), this.today));
  protected readonly agenda = computed(() => groupAgenda(agendaEvents(this.visible(), this.today, this.agendaWhen())));

  protected readonly weekdays = computed(() => {
    const locale = localeSignal() === 'th' ? 'th-TH' : 'en-US';
    const monday = new Date(2026, 11, 21);
    return Array.from({ length: 7 }, (_, index) =>
      addDays(monday, index).toLocaleDateString(locale, { weekday: 'short' }),
    );
  });

  protected viewId(): MonthCalView {
    const value = this.view();
    return MONTH_CAL_VIEWS.includes(value as MonthCalView) ? (value as MonthCalView) : 'month';
  }

  protected summary(): string {
    localeSignal();
    const rows = this.visible();
    const next = nextEvent(rows, this.today);
    return t('monthCalSummary')
      .replace('{day}', dayLabel(this.today, localeSignal()))
      .replace('{count}', String(weekEvents(rows, this.today).length))
      .replace('{next}', next?.title ?? t('monthCalNoNext'));
  }

  protected monthTitle(): string {
    return monthLabel(this.month(), localeSignal());
  }

  protected monthCount(): string {
    localeSignal();
    return t('monthCalMonthCount').replace('{count}', String(eventsInMonth(this.visible(), this.month()).length));
  }

  protected selectedHeading(): string {
    return dayLabel(this.selected(), localeSignal());
  }

  protected agendaLead(): string {
    localeSignal();
    const count = agendaEvents(this.visible(), this.today, this.agendaWhen()).length;
    const key = this.agendaWhen() === 'upcoming' ? 'monthCalAgendaLead' : 'monthCalAgendaPastLead';
    return t(key).replace('{count}', String(count));
  }

  protected preview(events: readonly MonthCalEvent[]) {
    return cellPreview(events);
  }

  protected moreLabel(count: number): string {
    localeSignal();
    return t('monthCalMore').replace('{count}', String(count));
  }

  protected kindLabel(kind: MonthCalKind): string {
    localeSignal();
    return t(KIND_KEY[kind]);
  }

  protected kindColor(kind: MonthCalKind): string {
    return toneVar(KIND_TONE[kind]);
  }

  protected kindBadge(kind: MonthCalKind) {
    return KIND_BADGE[kind];
  }

  protected eventEnd(event: MonthCalEvent): string {
    return endTime(event.start, event.hours);
  }

  protected dayAria(date: Date, count: number): string {
    localeSignal();
    return t('monthCalDayAria')
      .replace('{day}', dayLabel(date, localeSignal()))
      .replace('{count}', String(count));
  }

  protected shortDay(date: Date): string {
    const locale = localeSignal() === 'th' ? 'th-TH' : 'en-US';
    return date.toLocaleDateString(locale, { day: 'numeric', month: 'short' });
  }

  protected agendaWeekday(date: Date): string {
    const locale = localeSignal() === 'th' ? 'th-TH' : 'en-US';
    return date.toLocaleDateString(locale, { weekday: 'short', month: 'short' });
  }

  protected relativeDay(date: Date): string {
    localeSignal();
    const diff = dayDiff(date, this.today);
    if (diff === 0) return t('monthCalRelativeToday');
    if (diff === 1) return t('monthCalRelativeTomorrow');
    if (diff === -1) return t('monthCalRelativeYesterday');
    if (diff > 1) return t('monthCalRelativeIn').replace('{n}', String(diff));
    return t('monthCalRelativeAgo').replace('{n}', String(Math.abs(diff)));
  }

  protected fieldError(field: MonthCalField): string {
    if (!this.tried()) return '';
    return draftIssues(this.draft()).includes(field) ? this.copy().required : '';
  }

  protected onHeader(event: HeaderActionEvent): void {
    if (event.id === 'create') this.openCreate();
  }

  protected read(event: Event): string {
    return (event.target as HTMLInputElement | HTMLSelectElement).value;
  }

  protected moveMonth(delta: number): void {
    this.month.set(shiftMonth(this.month(), delta));
  }

  protected goToday(): void {
    this.month.set(new Date(this.today.getFullYear(), this.today.getMonth(), 1));
    this.selected.set(this.today);
  }

  protected pickDay(date: Date): void {
    const day = startOfDay(date);
    this.selected.set(day);
    if (day.getMonth() !== this.month().getMonth() || day.getFullYear() !== this.month().getFullYear()) {
      this.month.set(new Date(day.getFullYear(), day.getMonth(), 1));
    }
  }

  protected toggleFilter(kind: MonthCalKind): void {
    this.kindsOn.set(toggleKind(this.kindsOn(), kind));
  }

  protected openEvent(event: MonthCalEvent): void {
    const route = eventRoute(event.kind);
    if (route) this.openRoute(route);
    else this.pickDay(event.date);
  }

  protected openAgenda(event: MonthCalEvent): void {
    this.pickDay(event.date);
    this.view.set('month');
  }

  protected openRoute(route: string): void {
    void this.router.navigateByUrl(route);
  }

  protected openCreate(): void {
    this.tried.set(false);
    this.draftTitle.set('');
    this.draftKind.set('meeting');
    this.draftDate.set(dayKey(this.selected()));
    this.draftStart.set('10:00');
    this.draftHours.set('1');
    this.createOpen.set(true);
  }

  protected saveEvent(): void {
    this.tried.set(true);
    const draft = this.draft();
    if (draftIssues(draft).length) {
      this.createModal()?.reject();
      return;
    }
    const date = parseDay(draft.date);
    if (!date) {
      this.createModal()?.reject();
      return;
    }
    const created: MonthCalEvent = {
      id: `n${nextId++}`,
      title: draft.title.trim(),
      date,
      start: draft.start.trim(),
      hours: Number(draft.hours),
      kind: draft.kind as MonthCalKind,
    };
    this.events.update((rows) => [...rows, created]);
    this.kindsOn.update((kinds) => new Set(kinds).add(created.kind));
    this.pickDay(date);
    this.view.set('month');
    this.createOpen.set(false);
    this.notice.success(t('monthCalCreated'));
  }

  private draft(): MonthCalDraft {
    return {
      title: this.draftTitle(),
      kind: this.draftKind(),
      date: this.draftDate(),
      start: this.draftStart(),
      hours: this.draftHours(),
    };
  }
}
