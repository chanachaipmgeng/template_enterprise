import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { sfCatalogOptions } from '../sf-demo';
import { SfRatingComponent, SfRatingOptions } from './sf-rating';

@Component({
  selector: 'app-sf-rating-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfRatingComponent],
  template: `
    <app-sf-rating
      [value]="score()"
      [itemsCount]="5"
      precision="Half"
      [allowReset]="true"
      [showTooltip]="true"
      labelTemplate="<span>\${value} / 5</span>"
      [showLabel]="true"
      [options]="options()"
      (valueChange)="score.set($event)"
    />
    <p class="fine">คะแนน: {{ score() }}</p>
  `,
  styles: `
    :host { display: flex; flex-direction: column; align-items: flex-start; gap: 8px; }
    .fine { margin: 0; }
  `,
})
export class SfRatingDemo {
  protected readonly options = sfCatalogOptions<SfRatingOptions>();
  protected readonly score = signal(3.5);
}
