import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { LiquidIndicatorDirective } from '../../motion/liquid-indicator.directive';

export interface ChartSegment {
  id: string;
  label: string;
}

/** Small pill switch for a chart card, for example 7 days, 30 days, 90 days. A sliding thumb follows the choice. */
@Component({
  selector: 'app-chart-segmented',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LiquidIndicatorDirective],
  template: `
    <div class="cs" role="group" [attr.aria-label]="label()" appLiquidIndicator=".cs-item.is-active">
      @for (item of items(); track item.id) {
        <button
          type="button"
          class="cs-item ui-press"
          [class.is-active]="item.id === value()"
          [attr.aria-pressed]="item.id === value()"
          (click)="value.set(item.id)"
        >
          {{ item.label }}
        </button>
      }
    </div>
  `,
  styles: `
    :host { display: inline-block; }
    .cs {
      position: relative;
      display: inline-flex;
      gap: 2px;
      padding: 3px;
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-pill);
      background: var(--surface-track);
    }
    .cs-item {
      position: relative;
      z-index: var(--z-base);
      padding: var(--space-1) var(--space-3);
      border: 0;
      border-radius: var(--radius-pill);
      background: transparent;
      color: var(--muted);
      font: inherit;
      font-size: var(--text-sm);
      font-weight: 600;
      cursor: pointer;
      transition: color var(--ui-dur) var(--ui-ease);
    }
    .cs-item:hover:not(.is-active) { color: var(--ink); }
    .cs-item:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: 1px; }
    .cs-item.is-active { color: var(--on-primary); cursor: default; transition-delay: calc(var(--ui-dur) * 1.2); }
    .cs ::ng-deep .liquid-indicator {
      border: 0;
      border-radius: var(--radius-pill);
      background: var(--primary);
      box-shadow: var(--shadow-pill);
    }
  `,
})
export class ChartSegmentedComponent {
  readonly items = input.required<readonly ChartSegment[]>();
  readonly value = model('');
  /** Accessible name of the group. */
  readonly label = input('');
}
