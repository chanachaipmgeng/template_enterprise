import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { sfCatalogOptions } from '../sf-demo';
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
  imports: [SfDropdownTreeComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="ปกติ">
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
      </app-catalog-variant>
      <app-catalog-variant label="เลือกโหนดเดียว">
        <div class="field">
          <app-sf-dropdown-tree
            [data]="nodes"
            [fields]="fields"
            [value]="single()"
            placeholder="เลือกหนึ่งหน่วยงาน"
            [showCheckBox]="false"
            [allowMultiSelection]="false"
            [allowFiltering]="true"
            [showClearButton]="true"
            [treeSettings]="openSettings"
            (valueChange)="single.set($event)"
          />
        </div>
      </app-catalog-variant>
      <app-catalog-variant label="เลือกหลายโหนด">
        <div class="field">
          <app-sf-dropdown-tree
            [data]="nodes"
            [fields]="fields"
            [value]="multi()"
            placeholder="เลือกได้หลายหน่วยงาน"
            [showCheckBox]="false"
            [allowMultiSelection]="true"
            [showClearButton]="true"
            [treeSettings]="openSettings"
            (valueChange)="multi.set($event)"
          />
        </div>
      </app-catalog-variant>
      <app-catalog-variant label="ปิดใช้">
        <div class="field">
          <app-sf-dropdown-tree
            [data]="nodes"
            [fields]="fields"
            [value]="locked"
            placeholder="ปิดใช้"
            [showCheckBox]="true"
            [disabled]="true"
          />
        </div>
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    .field { max-width: 360px; }
    .fine { margin: var(--space-2) 0 0; color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class SfDropdownTreeCatalogDemo {
  protected readonly nodes = NODES;
  protected readonly fields = { text: 'text', value: 'id', child: 'children' };
  protected readonly treeSettings = { autoCheck: true, expandOn: 'Click' as const };
  protected readonly openSettings = { expandOn: 'Click' as const };
  protected readonly value = signal<string[]>(['ops']);
  protected readonly single = signal<string[]>(['fin']);
  protected readonly multi = signal<string[]>(['ops', 'north']);
  protected readonly locked = ['ops'];
  protected readonly options = sfCatalogOptions<SfDropdownTreeOptions>();
}
