import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { SfDropdownComponent } from '../../../shared/sf/sf-dropdown/sf-dropdown';

const ITEMS = [
  { id: 'draft', text: 'ร่าง' },
  { id: 'doing', text: 'กำลังทำ' },
  { id: 'done', text: 'เสร็จ' },
];

@Component({
  selector: 'app-catalog-dropdown-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfDropdownComponent],
  template: `
    <div class="field">
      <app-sf-dropdown [data]="items" [value]="value()" placeholder="เลือกสถานะ" (valueChange)="value.set($event)" />
    </div>
    <p class="fine">ค่า: {{ value() || 'ยังไม่เลือก' }}</p>
  `,
  styles: `
    .field { max-width: 280px; }
    .fine { margin: var(--space-2) 0 0; }
  `,
})
export class DropdownCatalogDemo {
  protected readonly items = ITEMS;
  protected readonly value = signal('draft');
}
