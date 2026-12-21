import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CountUpDirective } from '../../../motion/count-up';
import { SfProgressBarComponent, type SfProgressTone } from '../../../sf/sf-progress-bar/sf-progress-bar';
import { goalPercent, type StatAccent } from '../stat-model';

const TONE: Readonly<Record<StatAccent, SfProgressTone>> = {
  primary: 'Info',
  cyan: 'Info',
  teal: 'Success',
  good: 'Success',
  violet: 'Info',
  amber: 'Warning',
  coral: 'Warning',
  bad: 'Danger',
};

/** Goal card: a title, "saved of target", a progress bar and the percent reached. */
@Component({
  selector: 'app-stat-goal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfProgressBarComponent, CountUpDirective],
  template: `
    <article class="sg ui-panel ui-motion ui-rise" [style.--i]="index()" [attr.aria-label]="title()">
      <header class="sg-head">
        <h3 class="sg-title">{{ title() }}</h3>
        <strong class="sg-percent" [appCountUp]="percentText()" [countUpDuration]="900">{{ percentText() }}</strong>
      </header>
      <p class="sg-line">
        <span class="sg-current">{{ currentText() }}</span>
        <span class="sg-of">{{ ofLabel() }} {{ targetText() }}</span>
      </p>
      <app-sf-progress-bar [value]="percent()" [tone]="tone()" />
    </article>
  `,
  styles: `
    :host { display: block; min-width: 0; height: 100%; }
    .sg { display: grid; gap: var(--space-2); align-content: start; height: 100%; }
    .sg:hover { box-shadow: var(--shadow-card-hover); border-color: var(--border-glow); }
    .sg-head { display: flex; align-items: baseline; justify-content: space-between; gap: var(--space-2); }
    .sg-title { margin: 0; color: var(--ink); font-size: var(--text-md); font-weight: 700; }
    .sg-percent { color: var(--ink); font-size: var(--text-xl); font-weight: 800; font-variant-numeric: tabular-nums; }
    .sg-line { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-1); margin: 0; font-variant-numeric: tabular-nums; }
    .sg-current { color: var(--ink); font-size: var(--text-lg); font-weight: 700; }
    .sg-of { color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class StatGoalComponent {
  readonly title = input.required<string>();
  /** Amount reached, as a number for the bar. */
  readonly current = input.required<number>();
  readonly target = input.required<number>();
  /** Amounts as shown, for example "฿26,008". */
  readonly currentText = input.required<string>();
  readonly targetText = input.required<string>();
  /** Word between the two amounts. */
  readonly ofLabel = input('จาก');
  readonly accent = input<StatAccent>('primary');
  readonly index = input(0);

  protected readonly percent = computed(() => goalPercent(this.current(), this.target()));
  protected readonly percentText = computed(() => `${this.percent()}%`);
  protected readonly tone = computed(() => TONE[this.accent()]);
}
