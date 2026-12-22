import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * One glass tile. Put it inside `app-tile-grid` (the host has the `listitem` role).
 *
 * Slots: `lead` (checkbox, logo, picture), `head` (title line), `meta` (facts under the title), the default slot
 * for body content, `trail` (count, menu, price) and `foot` (a bar of controls under a divider).
 * `selected` adds a start bar and a tint, so selection never relies on colour alone.
 */
@Component({
  selector: 'app-tile',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // The entrance runs on the host: an animation that fills forwards would otherwise pin the inner `transform` and stop the hover lift.
  host: { role: 'listitem', class: 'ui-rise', '[style.--i]': 'index()' },
  template: `
    <div class="tl ui-panel ui-motion ui-lift" [class.is-selected]="selected()">
      <div class="tl-top">
        <div class="tl-lead"><ng-content select="[lead]" /></div>
        <div class="tl-main">
          <div class="tl-head"><ng-content select="[head]" /></div>
          <div class="tl-meta"><ng-content select="[meta]" /></div>
          <ng-content />
        </div>
        <div class="tl-trail"><ng-content select="[trail]" /></div>
      </div>
      <div class="tl-foot"><ng-content select="[foot]" /></div>
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    /* A tile menu opens inside the tile, and each tile is its own stacking context. Lift the focused tile above its neighbours. */
    :host(:focus-within) { position: relative; z-index: 5; }
    .tl {
      --panel-pad: var(--space-4);
      display: grid;
      gap: var(--space-3);
      height: 100%;
      border-inline-start: 3px solid transparent;
    }
    .tl:hover { transform: translateY(-2px); }
    .tl.is-selected {
      border-inline-start-color: var(--primary-bright);
      background: color-mix(in srgb, var(--primary-bright) 10%, var(--card));
    }
    .tl-top { display: flex; gap: var(--space-3); align-items: flex-start; min-width: 0; }
    .tl-lead, .tl-trail { display: flex; flex: none; gap: var(--space-2); align-items: center; }
    .tl-lead:empty, .tl-trail:empty, .tl-meta:empty, .tl-head:empty { display: none; }
    .tl-main { display: grid; flex: 1 1 0; gap: var(--space-2); min-width: 0; }
    .tl-head { min-width: 0; color: var(--ink); font-size: var(--text-md); font-weight: 700; line-height: var(--leading-snug); overflow-wrap: anywhere; }
    .tl-foot {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-2);
      align-items: center;
      padding-block-start: var(--space-3);
      border-block-start: 1px solid var(--border-glass);
    }
    .tl-foot:empty { display: none; }
  `,
})
export class TileComponent {
  /** Position in the grid, for the staggered entrance. */
  readonly index = input(0);
  readonly selected = input(false);
}
