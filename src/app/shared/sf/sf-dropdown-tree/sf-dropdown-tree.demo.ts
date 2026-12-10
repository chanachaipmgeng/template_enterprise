import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { SfDropdownTreeComponent, type SfDropdownTreeOptions } from './sf-dropdown-tree';

const NODES = [
  {
    id: 'hq',
    text: 'สำนักงานใหญ่',
    children: [
      { id: 'ops', text: 'ปฏิบัติการ' },
      { id: 'fin', text: 'การเงิน' },
      { id: 'people', text: 'บุคคล' },
    ],
  },
  {
    id: 'branch',
    text: 'สาขา',
    children: [
      { id: 'north', text: 'ภาคเหนือ' },
      { id: 'south', text: 'ภาคใต้' },
      { id: 'east', text: 'ภาคตะวันออก' },
    ],
  },
];

@Component({
  selector: 'app-sf-dropdown-tree-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfDropdownTreeComponent],
  template: `
    <div class="field">
      <app-sf-dropdown-tree
        [data]="nodes"
        [fields]="fields"
        [value]="value()"
        placeholder="เลือกหน่วยงาน"
        [showCheckBox]="true"
        [allowFiltering]="true"
        [showSelectAll]="true"
        [treeSettings]="treeSettings"
        [options]="options()"
        (valueChange)="value.set($event)"
      />
    </div>
    <p class="fine">ค่า: {{ value().join(', ') || 'ยังไม่เลือก' }}</p>
  `,
  styles: `
    .field { max-width: 320px; }
    .fine { margin: 8px 0 0; }
  `,
})
export class SfDropdownTreeCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly nodes = NODES;
  protected readonly fields = { text: 'text', value: 'id', child: 'children' };
  protected readonly treeSettings = { autoCheck: true, expandOn: 'Click' as const };
  protected readonly value = signal<string[]>(['ops']);
  protected readonly options = computed(() => this.ctx.options() as SfDropdownTreeOptions);
}
