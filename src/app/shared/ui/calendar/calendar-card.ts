import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Frame for a calendar block: title and subtitle with an actions slot, then the body.
 * The body is a two-column grid (calendar, list) once the card is wide enough and one column below that.
 *
 * Slots: `[cardActions]` at the top right, default content for the body.
 */
@Component({
  selector: 'app-calendar-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="cc ui-rise" [attr.aria-label]="title()">
      <header class="cc-head">
        <div class="cc-titles">
          <h3 class="cc-title">{{ title() }}</h3>
          @if (subtitle()) {
            <p class="cc-sub">{{ subtitle() }}</p>
          }
        </div>
        <div class="cc-actions"><ng-content select="[cardActions]" /></div>
      </header>
      <div class="cc-body"><ng-content /></div>
    </section>
  `,
  styles: `
    :host { display: block; min-width: 0; container-type: inline-size; }
    .cc {
      display: grid;
      gap: var(--space-4);
      padding: var(--space-5) var(--space-6);
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-panel);
      background: var(--surface-glass-strong);
    }
    .cc-head { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: var(--space-3); }
    .cc-titles { display: grid; gap: var(--space-0-5); min-width: 0; }
    .cc-title { margin: 0; color: var(--ink); font-size: var(--text-lg); font-weight: 700; }
    .cc-sub { margin: 0; color: var(--muted); font-size: var(--text-sm); }
    .cc-actions { display: inline-flex; align-items: center; gap: var(--space-2); }
    .cc-actions:empty { display: none; }
    .cc-body { display: grid; gap: var(--space-5); min-width: 0; align-items: start; }
    @container (min-width: 640px) {
      .cc-body { grid-template-columns: minmax(280px, 340px) minmax(0, 1fr); gap: var(--space-6); }
    }
  `,
})
export class CalendarCardComponent {
  readonly title = input.required<string>();
  readonly subtitle = input('');
}
