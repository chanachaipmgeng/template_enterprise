import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { SF_DROPDOWN_VIRTUAL_PROVIDERS, SfMultiSelectComponent, type SfMultiSelectOptions } from './sf-multiselect';

interface TagRow {
  text: string;
  value: string;
  group: string;
}

const TAGS: TagRow[] = [
  { text: 'เอกสาร', value: 'docs', group: 'งาน' },
  { text: 'ฟอร์ม', value: 'forms', group: 'งาน' },
  { text: 'รายงาน', value: 'reports', group: 'งาน' },
  { text: 'วางแผน', value: 'plan', group: 'บริหาร' },
  { text: 'งบประมาณ', value: 'budget', group: 'บริหาร' },
  { text: 'บุคคล', value: 'people', group: 'บริหาร' },
];

const VIRTUAL_TAGS: TagRow[] = Array.from({ length: 80 }, (_, index) => {
  const n = index + 1;
  return { text: `แท็ก ${n}`, value: `tag-${n}`, group: n % 2 === 0 ? 'คู่' : 'คี่' };
});

@Component({
  selector: 'app-sf-multiselect-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfMultiSelectComponent],
  providers: SF_DROPDOWN_VIRTUAL_PROVIDERS,
  template: `
    <div class="field">
      <app-sf-multiselect
        [items]="rows()"
        [fields]="fields"
        [groupBy]="'group'"
        [value]="value()"
        [options]="options()"
        (valueChange)="value.set($event)"
      />
    </div>
    <p class="fine">เลือก: {{ value().join(', ') || 'ยังไม่เลือก' }}</p>
  `,
  styles: `
    .field { max-width: 360px; }
    .fine { margin: 8px 0 0; }
  `,
})
export class SfMultiSelectCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly fields = { text: 'text', value: 'value', groupBy: 'group' };
  protected readonly value = signal<string[]>(['docs']);
  protected readonly options = computed(() => this.ctx.options() as SfMultiSelectOptions);
  protected readonly rows = computed(() => (this.options().enableVirtualization ? VIRTUAL_TAGS : TAGS));
}
