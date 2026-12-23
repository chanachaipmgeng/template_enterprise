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
    <section class="gb ui-panel ui-rise" [attr.aria-label]="title()">
      <header class="gb-head ui-card-head">
        <div class="gb-titles ui-card-head-copy">
          <h3 class="gb-title ui-card-head-title">{{ title() }}</h3>
          @if (subtitle()) {
            <p class="gb-sub ui-card-head-sub">{{ subtitle() }}</p>
          }
        </div>
        <div class="gb-actions"><ng-content select="[blockActions]" /></div>
      </header>
      <ng-content select="[blockSummary]" />
      <div class="gb-toolbar ui-toolbar"><ng-content select="[blockToolbar]" /></div>
      <div class="gb-body"><ng-content /></div>
    </section>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .gb { display: grid; gap: var(--space-4); }
    .gb-actions { display: inline-flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }
    .gb-actions:empty, .gb-toolbar:empty { display: none; }
    .gb-toolbar { gap: var(--space-3); min-width: 0; }
    .gb-body { display: grid; gap: var(--space-3); min-width: 0; }
  `,
})
export class GridBlockComponent {
  readonly title = input.required<string>();
  readonly subtitle = input('');
}
