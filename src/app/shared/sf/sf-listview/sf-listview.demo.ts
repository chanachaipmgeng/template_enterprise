import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { type SelectEventArgs } from '@syncfusion/ej2-lists';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import {
  SF_LISTVIEW_VIRTUAL_PROVIDERS,
  SfListViewComponent,
  type SfListItem,
  type SfListViewOptions,
} from './sf-listview';

const SORTS = ['None', 'Ascending', 'Descending'] as const;
const GROUPS = ['เอกสาร', 'รายงาน', 'การเงิน'] as const;

const ITEMS: SfListItem[] = [
  {
    id: '1',
    text: 'ร่างขอบเขตงาน',
    group: 'เอกสาร',
    icon: 'e-icons e-file',
    tooltip: 'เก็บหัวข้อกับเจ้าของงาน',
    child: [
      { id: '1a', text: 'ภาคผนวก ก', icon: 'e-icons e-file' },
      { id: '1b', text: 'ภาคผนวก ข', icon: 'e-icons e-file' },
    ],
  },
  { id: '2', text: 'แบบฟอร์มตรวจรับ', group: 'เอกสาร', icon: 'e-icons e-file', isChecked: true },
  { id: '3', text: 'สรุปรายงานสัปดาห์', group: 'รายงาน', icon: 'e-icons e-file', tooltip: 'รวมตัวเลขสามแผนก' },
  { id: '4', text: 'จัดลำดับไตรมาส', group: 'รายงาน', icon: 'e-icons e-file' },
  { id: '5', text: 'ปิดงวด', group: 'การเงิน', icon: 'e-icons e-check', enabled: false },
];

const VIRTUAL_ITEMS: SfListItem[] = Array.from({ length: 48 }, (_, index) => ({
  id: `v${index + 1}`,
  text: `รายการ ${index + 1}`,
  group: GROUPS[index % GROUPS.length],
  icon: 'e-icons e-file',
}));

@Component({
  selector: 'app-catalog-listview-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfListViewComponent, CatalogVariants, CatalogVariant],
  providers: [...SF_LISTVIEW_VIRTUAL_PROVIDERS],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="จัดกลุ่ม">
        <app-sf-listview
          [items]="rows()"
          headerTitle="รายการงาน"
          height="320px"
          [group]="grouped()"
          [showCheckBox]="true"
          [sortOrder]="sortOrder()"
          [virtualization]="virtual()"
          [itemTemplate]="itemTpl"
          [options]="options()"
          motion="none"
          (select)="onSelect($event)"
        />
        <p class="fine">{{ note() }}</p>
      </app-catalog-variant>
      <app-catalog-variant label="รายการธรรมดา">
        <app-sf-listview [items]="plain" headerTitle="รายการงาน" height="220px" [showHeader]="true" [group]="false" motion="none" />
      </app-catalog-variant>
      <app-catalog-variant label="เรียงชื่อ">
        <app-sf-listview [items]="sorted" height="220px" [group]="false" sortOrder="Ascending" [showIcon]="true" motion="none" />
      </app-catalog-variant>
    </app-catalog-variants>
    <ng-template #itemTpl let-row>
      <div class="item">
        <span>{{ row.text }}</span>
        @if (row.tooltip) {
          <small>{{ row.tooltip }}</small>
        }
      </div>
    </ng-template>
  `,
  styles: `
    .item { display: flex; flex-direction: column; gap: var(--space-0-5); }
    .item small { color: var(--muted); }
    .fine { margin: var(--space-2) 0 0; color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class ListViewCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly note = signal('เลือกแถว หรือเปิดรายการย่อย');
  protected readonly plain = prefixList(ITEMS, 'plain');
  protected readonly sorted = prefixList(ITEMS, 'sort');
  protected readonly options = computed(() => this.ctx.options() as SfListViewOptions);
  protected readonly grouped = computed(() => toggleOr(this.ctx, 'group', true));
  protected readonly sortOrder = computed(() => oneOf(this.ctx.pick('sortOrder'), SORTS, 'None'));
  protected readonly virtual = computed(() => {
    const flag = this.options()['enableVirtualization'];
    if (typeof flag === 'boolean') return flag;
    return toggleOr(this.ctx, 'virtualization', false);
  });
  protected readonly rows = computed(() => (this.virtual() ? VIRTUAL_ITEMS : ITEMS));

  protected onSelect(args: SelectEventArgs): void {
    const text = args.text ?? '';
    this.note.set(text ? `เลือก ${text}` : 'เลือกแถวแล้ว');
  }
}

function prefixList(items: readonly SfListItem[], prefix: string): SfListItem[] {
  return items.map((item) => ({
    ...item,
    id: item.id ? `${prefix}-${item.id}` : undefined,
    child: item.child ? prefixList(item.child, prefix) : undefined,
  }));
}

function toggleOr(ctx: CatalogDemoContext, id: string, fallback: boolean): boolean {
  if (!ctx.entry()?.toggles.some((toggle) => toggle.id === id)) return fallback;
  return ctx.on(id);
}

function oneOf<T extends string>(value: string | number | boolean, allowed: readonly T[], fallback: T): T {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value) ? (value as T) : fallback;
}
