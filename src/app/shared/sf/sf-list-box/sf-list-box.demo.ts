import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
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
  imports: [SfListBoxComponent],
  template: `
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
    <p class="fine">ซ้าย: {{ value().join(', ') || '—' }} · ขวา: {{ targetValue().join(', ') || '—' }}</p>
  `,
  styles: `
    :host { display: block; max-width: 640px; }
    .fine { margin: 8px 0 0; }
  `,
})
export class SfListBoxCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly available = AVAILABLE;
  protected readonly chosen = CHOSEN;
  protected readonly value = signal<string[]>(['docs']);
  protected readonly targetValue = signal<string[]>(['notice']);
  protected readonly options = computed(() => this.ctx.options() as SfListBoxOptions);
}
