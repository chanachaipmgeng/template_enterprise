import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';
import { CountUpDirective } from '../../motion/count-up';
import { SfButtonComponent } from '../../sf/sf-button/sf-button';

export interface GridBarAction {
  id: string;
  label: string;
  iconCss?: string;
}

/**
 * Bar that appears above a grid while rows are selected: how many, bulk actions, and a clear button.
 * Renders nothing when the count is 0.
 */
@Component({
  selector: 'app-grid-selection-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfButtonComponent, CountUpDirective],
  template: `
    @if (count() > 0) {
      <div class="sb ui-rise" role="status">
        <span class="sb-count">
          <strong [appCountUp]="count()" [countUpDuration]="400">{{ count() }}</strong>
          {{ copy().selected }}
        </span>
        <span class="sb-actions">
          @for (item of actions(); track item.id) {
            <app-sf-button
              variant="outline"
              size="small"
              [content]="item.label"
              [iconCss]="item.iconCss ?? ''"
              [stateMotion]="true"
              (clicked)="action.emit(item.id)"
            />
          }
          <app-sf-button variant="flat" size="small" [content]="copy().clear" [stateMotion]="true" (clicked)="clear.emit()" />
        </span>
      </div>
    }
  `,
  styles: `
    /* No box of its own, so an empty bar adds no gap in the block body. */
    :host { display: contents; }
    .sb {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-2) var(--space-4);
      padding: var(--space-2) var(--space-3);
      border: 1px solid color-mix(in srgb, var(--primary) 35%, transparent);
      border-radius: var(--radius-card);
      background: color-mix(in srgb, var(--primary) 10%, var(--surface-glass-strong));
    }
    .sb-count { color: var(--muted); font-size: var(--text-sm); }
    .sb-count strong { color: var(--ink); font-size: var(--text-lg); font-variant-numeric: tabular-nums; }
    .sb-actions { display: inline-flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }
  `,
})
export class GridSelectionBarComponent {
  readonly count = input(0);
  readonly actions = input<readonly GridBarAction[]>([]);
  readonly clear = output<void>();
  /** Id of the action that was chosen. */
  readonly action = output<string>();

  protected readonly copy = computed(() => {
    localeSignal();
    return { selected: t('gridSelected'), clear: t('gridClearSelection') };
  });
}
