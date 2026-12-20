import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { BreadcrumbItem } from '../breadcrumb/breadcrumb';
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
      [crumbs]="crumbs()"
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
  readonly crumbs = input<readonly BreadcrumbItem[]>([]);
  readonly badge = input('');
  readonly metrics = input<readonly HeroBandMetric[]>([]);
}
