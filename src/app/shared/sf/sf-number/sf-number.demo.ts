import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { sfCatalogOptions } from '../sf-demo';
import { SfNumberComponent, SfNumberOptions } from './sf-number';

@Component({
  selector: 'app-sf-number-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfNumberComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="ปกติ">
        <div class="field">
          <app-sf-number [value]="value()" [options]="options()" (valueChange)="value.set($event)" />
        </div>
        <p class="fine">ค่า: {{ value() }}</p>
      </app-catalog-variant>
      <app-catalog-variant label="บาท">
        <div class="field">
          <app-sf-number preset="thb" [value]="baht()" placeholder="จำนวนเงิน" (valueChange)="baht.set($event)" />
        </div>
      </app-catalog-variant>
      <app-catalog-variant label="ปี พ.ศ.">
        <div class="field">
          <app-sf-number preset="yearBe" [value]="year()" placeholder="ปี พ.ศ." (valueChange)="year.set($event)" />
        </div>
      </app-catalog-variant>
      <app-catalog-variant label="ปิดใช้">
        <div class="field">
          <app-sf-number [value]="500" [disabled]="true" />
        </div>
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    .field { max-width: 240px; }
    .fine { margin: var(--space-2) 0 0; color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class SfNumberDemo {
  protected readonly options = sfCatalogOptions<SfNumberOptions>();
  protected readonly value = signal(1280);
  protected readonly baht = signal(24500);
  protected readonly year = signal(2569);
}
