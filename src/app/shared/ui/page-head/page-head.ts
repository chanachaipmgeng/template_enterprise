import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { HeroBandComponent, HeroBandMetric } from '../hero-band/hero-band';

@Component({
  selector: 'app-page-head',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HeroBandComponent],
  template: `
    <app-hero-band
      [title]="title()"
      [subtitle]="description()"
      [crumb]="breadcrumb()"
      [badge]="badge()"
      [metrics]="metrics()"
    >
      <ng-content />
    </app-hero-band>
  `,
})
export class PageHeadComponent {
  readonly title = input('');
  readonly description = input('');
  readonly breadcrumb = input('');
  readonly badge = input('');
  readonly metrics = input<readonly HeroBandMetric[]>([]);
}
