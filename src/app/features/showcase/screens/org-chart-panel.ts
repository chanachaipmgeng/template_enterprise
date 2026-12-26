import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { LiquidIndicatorDirective } from '../../../shared/motion/liquid-indicator.directive';
import { SfSliderComponent } from '../../../shared/sf/sf-slider/sf-slider';
import { SfSwitchComponent } from '../../../shared/sf/sf-switch/sf-switch';
import type { OrgAlignment, OrgDensity, OrgOrientation } from '../org-chart.data';

export interface OrgChartPanelCopy {
  focus: string;
  openDetail: string;
  direction: string;
  align: string;
  density: string;
  spacing: string;
  spacingH: string;
  spacingV: string;
  expand: string;
  expandLabel: string;
  restore: string;
}

export interface OrgChartChoice<T extends string> {
  id: T;
  label: string;
}

/** Selected person and layout controls beside the org chart. */
@Component({
  selector: 'app-org-chart-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LiquidIndicatorDirective, SfSliderComponent, SfSwitchComponent],
  template: `
    <aside class="oc-panel">
      <section class="oc-pick">
        <div class="oc-pick__row">
          <span class="oc-pick__avatar" [style.--tone]="tone()">{{ initials() }}</span>
          <div class="oc-pick__text">
            <strong>{{ name() }}</strong>
            <small>{{ title() }}</small>
          </div>
        </div>
        <div class="oc-pick__meta">
          <span class="oc-pick__chip" [style.--tone]="tone()">{{ deptLabel() }}</span>
          <span>{{ reportsText() }}</span>
        </div>
        <button type="button" class="oc-pick__go" (click)="focused.emit()">{{ copy().focus }}</button>
        <button type="button" class="oc-pick__go" (click)="detailOpened.emit()">{{ copy().openDetail }}</button>
      </section>

      <section class="oc-group">
        <h4>{{ copy().direction }}</h4>
        <div class="oc-seg oc-seg--grid" role="radiogroup" [attr.aria-label]="copy().direction" appLiquidIndicator=".is-active">
          @for (item of orientationItems(); track item.id) {
            <button
              type="button"
              role="radio"
              class="oc-seg__btn"
              [class.is-active]="orientation() === item.id"
              [attr.aria-checked]="orientation() === item.id"
              (click)="orientationChange.emit(item.id)"
            >
              {{ item.label }}
            </button>
          }
        </div>
      </section>

      <section class="oc-group">
        <h4>{{ copy().align }}</h4>
        <div class="oc-seg oc-seg--grid" role="radiogroup" [attr.aria-label]="copy().align" appLiquidIndicator=".is-active">
          @for (item of alignmentItems(); track item.id) {
            <button
              type="button"
              role="radio"
              class="oc-seg__btn"
              [class.is-active]="alignment() === item.id"
              [attr.aria-checked]="alignment() === item.id"
              (click)="alignmentChange.emit(item.id)"
            >
              {{ item.label }}
            </button>
          }
        </div>
      </section>

      <section class="oc-group">
        <h4>{{ copy().density }}</h4>
        <div class="oc-seg" role="radiogroup" [attr.aria-label]="copy().density" appLiquidIndicator=".is-active">
          @for (item of densityItems(); track item.id) {
            <button
              type="button"
              role="radio"
              class="oc-seg__btn"
              [class.is-active]="density() === item.id"
              [attr.aria-checked]="density() === item.id"
              (click)="densityChange.emit(item.id)"
            >
              {{ item.label }}
            </button>
          }
        </div>
      </section>

      <section class="oc-group">
        <h4>{{ copy().spacing }}</h4>
        <div class="oc-range">
          <span>{{ copy().spacingH }}</span>
          <app-sf-slider [value]="hSpacing()" [min]="10" [max]="120" [step]="5" (valueChange)="hSpacingChange.emit($event)" />
          <em>{{ hSpacing() }}</em>
        </div>
        <div class="oc-range">
          <span>{{ copy().spacingV }}</span>
          <app-sf-slider [value]="vSpacing()" [min]="20" [max]="140" [step]="5" (valueChange)="vSpacingChange.emit($event)" />
          <em>{{ vSpacing() }}</em>
        </div>
      </section>

      <section class="oc-group oc-group--row">
        <span>{{ copy().expandLabel }}</span>
        <app-sf-switch [checked]="expandable()" [ariaLabel]="copy().expand" (checkedChange)="expandableChange.emit($event)" />
      </section>

      <button type="button" class="oc-reset" (click)="restored.emit()">{{ copy().restore }}</button>
    </aside>
  `,
  styles: `:host { display: block; min-width: 0; }`,
})
export class OrgChartPanelComponent {
  readonly copy = input.required<OrgChartPanelCopy>();
  readonly name = input('');
  readonly title = input('');
  readonly initials = input('');
  readonly tone = input('');
  readonly deptLabel = input('');
  readonly reportsText = input('');
  readonly orientation = input<OrgOrientation>('TopToBottom');
  readonly alignment = input<OrgAlignment>('vertical-left');
  readonly density = input<OrgDensity>('full');
  readonly orientationItems = input<readonly OrgChartChoice<OrgOrientation>[]>([]);
  readonly alignmentItems = input<readonly OrgChartChoice<OrgAlignment>[]>([]);
  readonly densityItems = input<readonly OrgChartChoice<OrgDensity>[]>([]);
  readonly hSpacing = input(40);
  readonly vSpacing = input(56);
  readonly expandable = input(true);

  readonly focused = output<void>();
  readonly detailOpened = output<void>();
  readonly orientationChange = output<OrgOrientation>();
  readonly alignmentChange = output<OrgAlignment>();
  readonly densityChange = output<OrgDensity>();
  readonly hSpacingChange = output<number | number[]>();
  readonly vSpacingChange = output<number | number[]>();
  readonly expandableChange = output<boolean>();
  readonly restored = output<void>();
}
