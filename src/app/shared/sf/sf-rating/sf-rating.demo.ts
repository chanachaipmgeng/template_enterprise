import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { sfCatalogOptions } from '../sf-demo';
import { SfRatingComponent, SfRatingOptions } from './sf-rating';

@Component({
  selector: 'app-sf-rating-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfRatingComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="หลัก">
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
      </app-catalog-variant>
      <app-catalog-variant label="สิบดวง · เต็ม">
        <app-sf-rating
          [value]="ten()"
          [itemsCount]="10"
          precision="Full"
          [showLabel]="true"
          labelTemplate="<span>\${value} / 10</span>"
          (valueChange)="ten.set($event)"
        />
      </app-catalog-variant>
      <app-catalog-variant label="อ่านอย่างเดียว">
        <app-sf-rating [value]="4" [itemsCount]="5" [readonly]="true" [showLabel]="true" />
      </app-catalog-variant>
      <app-catalog-variant label="ปิดใช้">
        <app-sf-rating [value]="2" [itemsCount]="5" [disabled]="true" [showTooltip]="false" />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    .fine { margin: var(--space-2) 0 0; color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class SfRatingDemo {
  protected readonly options = sfCatalogOptions<SfRatingOptions>();
  protected readonly score = signal(3.5);
  protected readonly ten = signal(7);
}
