import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { type SelectEventArgs } from '@syncfusion/ej2-lists';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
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
  imports: [SfListViewComponent],
  providers: [...SF_LISTVIEW_VIRTUAL_PROVIDERS],
  template: `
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
    .item { display: flex; flex-direction: column; gap: 2px; }
    .item small { color: var(--muted); }
    .fine { margin: 8px 0 0; color: var(--muted); font-size: 13px; }
  `,
})
export class ListViewCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly note = signal('เลือกแถว หรือเปิดรายการย่อย');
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

function toggleOr(ctx: CatalogDemoContext, id: string, fallback: boolean): boolean {
  if (!ctx.entry()?.toggles.some((toggle) => toggle.id === id)) return fallback;
  return ctx.on(id);
}

function oneOf<T extends string>(value: string | number | boolean, allowed: readonly T[], fallback: T): T {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value) ? (value as T) : fallback;
}
