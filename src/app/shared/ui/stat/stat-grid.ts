import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Responsive row of statistic cards. Cards share the width and wrap to fewer columns on narrow screens.
 * Cards rise in one after another; give each card `[index]` for the stagger.
 */
@Component({
  selector: 'app-stat-grid',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div class="sg" [style.--sg-min]="min()"><ng-content /></div>`,
  styles: `
    :host { display: block; min-width: 0; }
    .sg {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, var(--sg-min, 220px)), 1fr));
      gap: var(--space-3);
    }
  `,
})
export class StatGridComponent {
  /** Narrowest a card may get before the row wraps, as a CSS length. */
  readonly min = input('220px');
}
