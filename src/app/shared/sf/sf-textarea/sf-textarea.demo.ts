import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { sfCatalogOptions } from '../sf-demo';
import { SfTextAreaComponent, SfTextAreaOptions } from './sf-textarea';

@Component({
  selector: 'app-sf-textarea-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfTextAreaComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="ปกติ">
        <div class="field">
          <app-sf-textarea
            [value]="value()"
            [rows]="4"
            [maxLength]="160"
            placeholder="บันทึกย่อ"
            [options]="options()"
            (valueChange)="value.set($event)"
          />
        </div>
      </app-catalog-variant>
      <app-catalog-variant label="ป้ายลอย">
        <div class="field">
          <app-sf-textarea
            [value]="floated()"
            [rows]="2"
            floatLabelType="Always"
            placeholder="บันทึกย่อ"
            (valueChange)="floated.set($event)"
          />
        </div>
      </app-catalog-variant>
      <app-catalog-variant label="ขยายสองทาง">
        <div class="field">
          <app-sf-textarea
            [value]="both()"
            [rows]="3"
            [maxLength]="80"
            resizeMode="Both"
            placeholder="ลากมุมเพื่อขยาย"
            (valueChange)="both.set($event)"
          />
        </div>
      </app-catalog-variant>
      <app-catalog-variant label="อ่านอย่างเดียว · ปิดใช้">
        <div class="row">
          <div class="field">
            <app-sf-textarea value="อ่านอย่างเดียว" [rows]="2" [readonly]="true" placeholder="อ่านอย่างเดียว" />
          </div>
          <div class="field">
            <app-sf-textarea value="ปิดใช้" [rows]="2" [disabled]="true" placeholder="ปิดใช้" />
          </div>
        </div>
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    .field { max-width: 480px; }
    .row { display: flex; flex-wrap: wrap; gap: var(--space-3); }
    .row .field { flex: 1 1 200px; }
  `,
})
export class SfTextAreaDemo {
  protected readonly options = sfCatalogOptions<SfTextAreaOptions>();
  protected readonly value = signal('ร่างบันทึกสำหรับตรวจทานขอบเขตงาน');
  protected readonly floated = signal('ป้ายลอยอยู่เหนือช่อง');
  protected readonly both = signal('ลากมุมเพื่อขยายทั้งสองทาง');
}
