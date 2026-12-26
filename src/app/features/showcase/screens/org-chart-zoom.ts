import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { SfSliderComponent } from '../../../shared/sf/sf-slider/sf-slider';

export interface OrgChartZoomCopy {
  zoom: string;
  zoomOut: string;
  zoomIn: string;
  fit: string;
}

/** Zoom stepper overlaid on the org-chart canvas. */
@Component({
  selector: 'app-org-chart-zoom',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfSliderComponent],
  template: `
    <div class="oc-zoom" role="group" [attr.aria-label]="copy().zoom">
      <button type="button" class="oc-zoom__step" [attr.aria-label]="copy().zoomOut" (click)="stepped.emit(-10)">−</button>
      <app-sf-slider
        class="oc-zoom__slider"
        [value]="zoom()"
        [min]="20"
        [max]="200"
        [step]="5"
        (valueChange)="slid.emit($event)"
      />
      <button type="button" class="oc-zoom__step" [attr.aria-label]="copy().zoomIn" (click)="stepped.emit(10)">+</button>
      <span class="oc-zoom__value">{{ zoom() }}%</span>
      <button type="button" class="oc-zoom__fit" (click)="fitted.emit()">{{ copy().fit }}</button>
    </div>
  `,
  styles: `:host { display: contents; }`,
})
export class OrgChartZoomComponent {
  readonly copy = input.required<OrgChartZoomCopy>();
  readonly zoom = input(100);
  readonly stepped = output<number>();
  readonly slid = output<number | number[]>();
  readonly fitted = output<void>();
}
