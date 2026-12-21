import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { SfMultiSelectComponent, SfMultiSelectOptions } from '../../../shared/sf/sf-multiselect/sf-multiselect';
import { CatalogDemoContext } from '../catalog-demo.context';

const ITEMS = [
  { text: 'เอกสาร', value: 'docs' },
  { text: 'ฟอร์ม', value: 'forms' },
  { text: 'รายงาน', value: 'reports' },
  { text: 'วางแผน', value: 'plan' },
];

@Component({
  selector: 'app-catalog-multiselect-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfMultiSelectComponent],
  template: `
    <div class="field">
      <app-sf-multiselect [items]="items" [value]="value()" [options]="options()" (valueChange)="value.set($event)" />
    </div>
    <p class="fine">เลือก: {{ value().join(', ') || 'ยังไม่เลือก' }}</p>
  `,
  styles: `
    .field { max-width: 360px; }
    .fine { margin: var(--space-2) 0 0; }
  `,
})
export class MultiselectCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly items = ITEMS;
  protected readonly value = signal<string[]>(['docs']);
  protected readonly options = computed(() => this.ctx.options() as SfMultiSelectOptions);
}
