import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { sfCatalogOptions } from '../sf-demo';
import { SfListBoxComponent, type SfListBoxOptions } from './sf-list-box';

const AVAILABLE = [
  { text: 'เอกสาร', value: 'docs' },
  { text: 'ฟอร์ม', value: 'forms' },
  { text: 'รายงาน', value: 'reports' },
  { text: 'วางแผน', value: 'plan' },
  { text: 'งบประมาณ', value: 'budget' },
  { text: 'บุคคล', value: 'people' },
];

const CHOSEN = [
  { text: 'ประกาศ', value: 'notice' },
  { text: 'บันทึก', value: 'memo' },
];

@Component({
  selector: 'app-sf-list-box-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfListBoxComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="ปกติ">
        <div class="wide">
          <app-sf-list-box
            [data]="available"
            [targetData]="chosen"
            [value]="value()"
            [targetValue]="targetValue()"
            selection="Multiple"
            [showCheckbox]="true"
            [allowFiltering]="true"
            [options]="options()"
            (valueChange)="value.set($event)"
            (targetValueChange)="targetValue.set($event)"
          />
        </div>
        <p class="fine">ซ้าย: {{ value().join(', ') || '—' }} · ขวา: {{ targetValue().join(', ') || '—' }}</p>
      </app-catalog-variant>
      <app-catalog-variant label="เลือกเดียว">
        <div class="field">
          <app-sf-list-box
            [data]="singleRows"
            [value]="singleValue()"
            selection="Single"
            [height]="220"
            (valueChange)="singleValue.set($event)"
          />
        </div>
      </app-catalog-variant>
      <app-catalog-variant label="ช่องทำเครื่องหมาย">
        <div class="field">
          <app-sf-list-box
            [data]="checkRows"
            [value]="checkValue()"
            selection="Multiple"
            [showCheckbox]="true"
            [showSelectAll]="true"
            [height]="240"
            (valueChange)="checkValue.set($event)"
          />
        </div>
      </app-catalog-variant>
      <app-catalog-variant label="ปิดใช้">
        <div class="field">
          <app-sf-list-box
            [data]="lockedRows"
            [value]="lockedValue"
            selection="Multiple"
            [showCheckbox]="true"
            [height]="200"
            [disabled]="true"
          />
        </div>
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    .wide { max-width: 640px; }
    .field { max-width: 360px; }
    .fine { margin: var(--space-2) 0 0; color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class SfListBoxCatalogDemo {
  protected readonly available = AVAILABLE.map((row) => ({ ...row }));
  protected readonly chosen = CHOSEN.map((row) => ({ ...row }));
  protected readonly singleRows = AVAILABLE.map((row) => ({ ...row }));
  protected readonly checkRows = AVAILABLE.map((row) => ({ ...row }));
  protected readonly lockedRows = AVAILABLE.map((row) => ({ ...row }));
  protected readonly value = signal<string[]>(['docs']);
  protected readonly targetValue = signal<string[]>(['notice']);
  protected readonly singleValue = signal<string[]>(['forms']);
  protected readonly checkValue = signal<string[]>(['docs', 'reports']);
  protected readonly lockedValue = ['budget'];
  protected readonly options = sfCatalogOptions<SfListBoxOptions>();
}
