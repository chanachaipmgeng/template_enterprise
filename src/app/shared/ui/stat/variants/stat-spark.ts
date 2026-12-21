import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { ThemeService } from '../../../../core/theme.service';
import { chartPalette } from '../../../sf/chart-template';
import { SfSparklineComponent, type SfSparklineType } from '../../../sf/sf-sparkline/sf-sparkline';
import { StatCardComponent } from '../stat-card';
import {
  STAT_ACCENT_PALETTE,
  type StatAccent,
  type StatChange,
  type StatChangePlacement,
  type StatIconPosition,
} from '../stat-model';

/**
 * Statistic card with a trend line under the figure. The line takes the accent colour of the theme palette
 * and is drawn when the card scrolls into view, so the draw-in is seen.
 */
@Component({
  selector: 'app-stat-spark',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [StatCardComponent, SfSparklineComponent],
  template: `
    <app-stat-card
      [label]="label()"
      [value]="value()"
      [unit]="unit()"
      [change]="change()"
      [changePlacement]="changePlacement()"
      [changeLabel]="changeLabel()"
      [detail]="detail()"
      [icon]="icon()"
      [iconPosition]="iconPosition()"
      [accent]="accent()"
      [invertTone]="invertTone()"
      [hint]="hint()"
      [index]="index()"
    >
      <!-- The line is drawn when the card scrolls into view, so the draw-in is seen. -->
      <div statSpark class="ss-line">
        @defer (on viewport) {
          <app-sf-sparkline [data]="data()" [type]="type()" [fill]="color()" height="52px" [lineWidth]="2" />
        } @placeholder {
          <div class="ss-hold"></div>
        }
      </div>
    </app-stat-card>
  `,
  styles: `
    :host { display: block; min-width: 0; height: 100%; }
    .ss-line { min-height: 52px; }
    .ss-hold { height: 52px; }
  `,
})
export class StatSparkComponent {
  private readonly theme = inject(ThemeService);

  readonly label = input.required<string>();
  readonly value = input.required<string>();
  readonly data = input.required<readonly number[]>();
  readonly type = input<SfSparklineType>('Line');
  readonly unit = input('');
  readonly change = input<StatChange | null>(null);
  readonly changePlacement = input<StatChangePlacement>('caption');
  readonly changeLabel = input('');
  readonly detail = input('');
  readonly icon = input('');
  readonly iconPosition = input<StatIconPosition>('none');
  readonly accent = input<StatAccent>('primary');
  readonly invertTone = input(false);
  readonly hint = input('');
  readonly index = input(0);

  protected readonly color = computed(() => chartPalette(this.theme.isDark())[STAT_ACCENT_PALETTE[this.accent()]] ?? '#4c68e5');
}
