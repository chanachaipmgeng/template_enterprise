import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { changeTone, formatChange, type StatChange } from './stat-model';

/**
 * Change figure with an arrow: "+12.5%" in green, "-3%" in red, "0%" in grey.
 * The sign is in the text, so the colour is never the only signal. `invertTone` is for costs and errors.
 */
@Component({
  selector: 'app-stat-change',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (change(); as value) {
      <span class="sch ui-pop" [attr.data-tone]="tone()" [attr.data-direction]="value.direction" [attr.data-variant]="variant()">
        <svg class="sch-arrow" viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M6 2 10.5 9h-9z" /></svg>
        {{ text() }}
      </span>
    }
  `,
  styles: `
    :host { display: inline-flex; min-width: 0; }
    .sch {
      --sch-tone: var(--muted);
      display: inline-flex;
      align-items: center;
      gap: var(--space-1);
      color: var(--sch-tone);
      font-size: var(--text-sm);
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }
    .sch[data-variant='pill'] {
      padding: 2px var(--space-2);
      border-radius: var(--radius-pill);
      background: color-mix(in srgb, var(--sch-tone) 16%, transparent);
    }
    .sch[data-tone='good'] { --sch-tone: var(--good); }
    .sch[data-tone='bad'] { --sch-tone: var(--bad); }
    .sch-arrow { width: 10px; height: 10px; fill: currentColor; }
    .sch[data-direction='down'] .sch-arrow { transform: rotate(180deg); }
    .sch[data-direction='flat'] .sch-arrow { display: none; }
  `,
})
export class StatChangeComponent {
  readonly change = input<StatChange | null>(null);
  /** For costs and errors, where going down is the good direction. */
  readonly invertTone = input(false);
  /** `pill` has a tinted background, `text` is the figure alone. */
  readonly variant = input<'pill' | 'text'>('pill');

  protected readonly text = computed(() => {
    const value = this.change();
    return value ? formatChange(value) : '';
  });

  protected readonly tone = computed(() => {
    const value = this.change();
    return value ? changeTone(value.direction, this.invertTone()) : 'flat';
  });
}
