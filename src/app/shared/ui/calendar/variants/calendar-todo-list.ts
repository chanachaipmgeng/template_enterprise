import { ChangeDetectionStrategy, Component, computed, input, model, output, signal } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { CountUpDirective } from '../../../motion/count-up';
import { SfButtonComponent } from '../../../sf/sf-button/sf-button';
import { SfCheckboxComponent } from '../../../sf/sf-checkbox/sf-checkbox';
import { SfTextboxComponent } from '../../../sf/sf-textbox/sf-textbox';
import { CalendarCardComponent } from '../calendar-card';
import { CalendarDayListComponent } from '../calendar-day-list';
import { CalendarPanelComponent } from '../calendar-panel';
import { CalendarTask, dayLabel, eventDays, eventsOn, formatRange, startOfDay, taskProgress } from '../calendar-model';

/**
 * Month grid with the day's to-do list. Done tasks get an animated strike-through, a progress bar counts up,
 * and an add button opens a one-line form. The list is two-way bound with `[(tasks)]`.
 */
@Component({
  selector: 'app-calendar-todo-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CalendarCardComponent,
    CalendarPanelComponent,
    CalendarDayListComponent,
    SfCheckboxComponent,
    SfButtonComponent,
    SfTextboxComponent,
    CountUpDirective,
  ],
  template: `
    <app-calendar-card [title]="title()" [subtitle]="subtitle()">
      <app-calendar-panel [(value)]="selected" [marked]="marked()" />
      <app-calendar-day-list [heading]="heading()" [count]="dayTasks().length">
        @if (dayTasks().length > 0) {
          <div dayHeader class="td-progress ui-rise" role="group" [attr.aria-label]="progressLabel()">
            <div class="td-track" aria-hidden="true"><div class="td-fill ui-motion" [style.width.%]="progress()"></div></div>
            <span class="td-figure">
              <strong [appCountUp]="progress() + '%'" [countUpDuration]="600">{{ progress() }}%</strong>
              {{ copy().done }}
            </span>
          </div>
        }
        @for (task of dayTasks(); track task.id; let i = $index) {
          <div role="listitem" class="td-row ui-rise ui-motion" [style.--i]="i" [class.is-done]="task.done">
            <app-sf-checkbox class="td-check" [label]="task.title" [checked]="task.done" (checkedChange)="toggle(task, $event)" />
            <span class="td-slot">{{ range(task) }}</span>
          </div>
        }
        <div dayFooter class="td-footer">
          @if (adding()) {
            <form class="td-form ui-rise" (submit)="save($event)">
              <app-sf-textbox
                class="td-input"
                [placeholder]="copy().placeholder"
                [value]="draft()"
                (valueChange)="draft.set($event)"
              />
              <app-sf-button variant="primary" size="small" [content]="copy().save" [stateMotion]="true" (clicked)="save($event)" />
              <app-sf-button variant="flat" size="small" [content]="copy().cancel" [stateMotion]="true" (clicked)="cancel()" />
            </form>
          } @else {
            <app-sf-button
              variant="outline"
              size="small"
              iconCss="e-icons e-plus"
              [content]="copy().add"
              [stateMotion]="true"
              (clicked)="adding.set(true)"
            />
          }
        </div>
      </app-calendar-day-list>
    </app-calendar-card>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .td-progress { display: grid; gap: var(--space-1-5); }
    .td-track { height: 6px; border-radius: var(--radius-pill); background: var(--surface-track); overflow: hidden; }
    .td-fill {
      height: 100%;
      border-radius: inherit;
      background: linear-gradient(90deg, var(--primary), var(--teal));
      transition-property: width;
    }
    .td-figure { color: var(--muted); font-size: var(--text-sm); }
    .td-figure strong { color: var(--ink); font-variant-numeric: tabular-nums; }
    .td-row {
      display: grid;
      gap: var(--space-0-5);
      padding: var(--space-2-5) var(--space-3);
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-card);
      background: color-mix(in srgb, var(--surface-glass-strong) 94%, var(--primary));
    }
    .td-row:hover { border-color: color-mix(in srgb, var(--primary) 40%, transparent); }
    .td-row.is-done { background: transparent; }
    .td-check ::ng-deep .e-label {
      color: var(--ink);
      font-weight: 600;
      background: linear-gradient(currentColor, currentColor) no-repeat 0 55% / 0 1.5px;
      transition-property: background-size, color;
      transition-duration: calc(var(--ui-dur) * 2);
      transition-timing-function: var(--ui-ease);
    }
    .td-row.is-done .td-check ::ng-deep .e-label { color: var(--muted); background-size: 100% 1.5px; }
    .td-slot { padding-inline-start: 28px; color: var(--muted); font-size: var(--text-sm); font-variant-numeric: tabular-nums; }
    .td-footer { display: grid; }
    .td-form { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }
    .td-input { flex: 1 1 160px; min-width: 0; }
  `,
})
export class CalendarTodoListComponent {
  readonly title = input.required<string>();
  readonly subtitle = input('');
  readonly tasks = model.required<CalendarTask[]>();
  readonly selected = model<Date | null>(startOfDay(new Date()));

  readonly taskToggle = output<{ id: string; done: boolean }>();
  readonly taskAdd = output<CalendarTask>();

  protected readonly adding = signal(false);
  protected readonly draft = signal('');

  protected readonly copy = computed(() => {
    localeSignal();
    return {
      add: t('calAddTask'),
      placeholder: t('calTaskPlaceholder'),
      save: t('calTaskSave'),
      cancel: t('calTaskCancel'),
      done: t('calTasksDone'),
    };
  });
  protected readonly marked = computed(() => eventDays(this.tasks()));
  protected readonly dayTasks = computed(() => eventsOn(this.tasks(), this.selected()));
  protected readonly progress = computed(() => taskProgress(this.dayTasks()));
  protected readonly progressLabel = computed(() => `${this.progress()}% ${this.copy().done}`);
  protected readonly heading = computed(() => {
    const day = this.selected();
    return day ? dayLabel(day, localeSignal()) : '';
  });

  protected range(task: CalendarTask): string {
    return formatRange(task.start, task.end);
  }

  protected toggle(task: CalendarTask, done: boolean): void {
    this.tasks.update((all) => all.map((entry) => (entry.id === task.id ? { ...entry, done } : entry)));
    this.taskToggle.emit({ id: task.id, done });
  }

  protected save(event: Event): void {
    event.preventDefault();
    const day = this.selected();
    const title = this.draft().trim();
    if (!title || !day) return;
    const task: CalendarTask = { id: `task-${Date.now()}`, title, date: day, start: '09:00', end: '10:00', done: false };
    this.tasks.update((all) => [...all, task]);
    this.taskAdd.emit(task);
    this.cancel();
  }

  protected cancel(): void {
    this.draft.set('');
    this.adding.set(false);
  }
}
