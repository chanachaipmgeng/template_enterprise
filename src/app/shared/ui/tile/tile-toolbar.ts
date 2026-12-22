import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Bar above a tile grid: an optional line `above` (breadcrumb), a title with `actions` on the right, then the
 * controls (search, switch, filters) in the default slot. Controls wrap on narrow screens.
 */
@Component({
  selector: 'app-tile-toolbar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="tb-above"><ng-content select="[above]" /></div>
    @if (title()) {
      <div class="tb-top">
        <div class="tb-title" role="heading" [attr.aria-level]="level()">{{ title() }}</div>
        <div class="tb-actions"><ng-content select="[actions]" /></div>
      </div>
    }
    <div class="tb-row"><ng-content /></div>
  `,
  styles: `
    :host { display: grid; gap: var(--space-3); min-width: 0; }
    .tb-above:empty, .tb-actions:empty, .tb-row:empty { display: none; }
    .tb-top { display: flex; flex-wrap: wrap; gap: var(--space-3); align-items: center; justify-content: space-between; }
    .tb-title { margin: 0; color: var(--ink); font-size: var(--text-xl); font-weight: 800; letter-spacing: -0.01em; }
    .tb-actions { display: flex; flex-wrap: wrap; gap: var(--space-2); align-items: center; }
    .tb-row { display: flex; flex-wrap: wrap; gap: var(--space-3); align-items: center; min-width: 0; }
  `,
})
export class TileToolbarComponent {
  readonly title = input('');
  /** Heading level for the title. */
  readonly level = input(4);
}
