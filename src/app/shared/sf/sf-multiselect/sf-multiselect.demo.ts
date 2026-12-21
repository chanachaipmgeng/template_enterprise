import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { sfCatalogOptions } from '../sf-demo';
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
  imports: [SfMultiSelectComponent, CatalogVariants, CatalogVariant],
  providers: SF_DROPDOWN_VIRTUAL_PROVIDERS,
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="ปกติ">
        <div class="field">
          <app-sf-multiselect
            [items]="rows()"
            [fields]="fields"
            [groupBy]="'group'"
            [value]="value()"
            placeholder="เลือกแบบกล่อง"
            [options]="options()"
            (valueChange)="value.set($event)"
          />
        </div>
        <p class="fine">เลือก: {{ value().join(', ') || 'ยังไม่เลือก' }}</p>
      </app-catalog-variant>
      <app-catalog-variant label="ค่าเริ่มต้น · คั่นรายการ">
        <div class="row">
          <div class="field">
            <app-sf-multiselect
              [items]="tags"
              [fields]="flatFields"
              [value]="plain()"
              mode="Default"
              placeholder="โหมดเริ่มต้น"
              (valueChange)="plain.set($event)"
            />
          </div>
          <div class="field">
            <app-sf-multiselect
              [items]="tags"
              [fields]="flatFields"
              [value]="delimited()"
              mode="Delimiter"
              [allowCustomValue]="true"
              [showClearButton]="true"
              placeholder="คั่นด้วยจุลภาค"
              (valueChange)="delimited.set($event)"
            />
          </div>
        </div>
      </app-catalog-variant>
      <app-catalog-variant label="ช่องทำเครื่องหมาย">
        <div class="field">
          <app-sf-multiselect
            [items]="tags"
            [fields]="fields"
            [groupBy]="'group'"
            [value]="checked()"
            mode="CheckBox"
            [showSelectAll]="true"
            [enableGroupCheckBox]="true"
            [allowFiltering]="true"
            placeholder="เลือกด้วยช่องทำเครื่องหมาย"
            (valueChange)="checked.set($event)"
          />
        </div>
      </app-catalog-variant>
      <app-catalog-variant label="ปิดใช้">
        <div class="field">
          <app-sf-multiselect
            [items]="tags"
            [fields]="flatFields"
            [value]="locked"
            mode="Box"
            placeholder="ปิดใช้"
            [disabled]="true"
          />
        </div>
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    .field { max-width: 360px; }
    .row { display: flex; flex-wrap: wrap; gap: var(--space-3); }
    .row .field { flex: 1 1 200px; }
    .fine { margin: var(--space-2) 0 0; color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class SfMultiSelectCatalogDemo {
  protected readonly fields = { text: 'text', value: 'value', groupBy: 'group' };
  protected readonly flatFields = { text: 'text', value: 'value' };
  protected readonly tags = TAGS;
  protected readonly value = signal<string[]>(['docs']);
  protected readonly plain = signal<string[]>(['reports']);
  protected readonly delimited = signal<string[]>(['docs', 'forms', 'budget']);
  protected readonly checked = signal<string[]>(['docs', 'plan']);
  protected readonly locked = ['docs', 'forms'];
  protected readonly options = sfCatalogOptions<SfMultiSelectOptions>();
  protected readonly rows = computed(() => (this.options().enableVirtualization ? VIRTUAL_TAGS : TAGS));
}
