import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Card around a data grid block: title and subtitle with an actions slot, an optional summary strip,
 * an optional toolbar row, then the grid.
 *
 * Slots: `[blockActions]` top right, `[blockSummary]` under the heading, `[blockToolbar]` above the grid,
 * default content for the grid.
 */
@Component({
  selector: 'app-grid-block',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="gb ui-rise" [attr.aria-label]="title()">
      <header class="gb-head">
        <div class="gb-titles">
          <h3 class="gb-title">{{ title() }}</h3>
          @if (subtitle()) {
            <p class="gb-sub">{{ subtitle() }}</p>
          }
        </div>
        <div class="gb-actions"><ng-content select="[blockActions]" /></div>
      </header>
      <ng-content select="[blockSummary]" />
      <div class="gb-toolbar"><ng-content select="[blockToolbar]" /></div>
      <div class="gb-body"><ng-content /></div>
    </section>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .gb {
      display: grid;
      gap: var(--space-4);
      padding: var(--space-5) var(--space-6);
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-panel);
      background: var(--surface-glass-strong);
    }
    .gb-head { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: var(--space-3); }
    .gb-titles { display: grid; gap: var(--space-0-5); min-width: 0; }
    .gb-title { margin: 0; color: var(--ink); font-size: var(--text-lg); font-weight: 700; }
    .gb-sub { margin: 0; color: var(--muted); font-size: var(--text-sm); }
    .gb-actions { display: inline-flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }
    .gb-actions:empty, .gb-toolbar:empty { display: none; }
    .gb-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); min-width: 0; }
    .gb-body { display: grid; gap: var(--space-3); min-width: 0; }
  `,
})
export class GridBlockComponent {
  readonly title = input.required<string>();
  readonly subtitle = input('');
}
