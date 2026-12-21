import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { type IDrillStartEventArgs, type IItemSelectedEventArgs, type LevelSettingsModel } from '@syncfusion/ej2-angular-treemap';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { catalogOn, catalogOneOf, type SfCatalogToggleSource } from '../sf-catalog-demo';
import {
  SF_TREEMAP_EXPORT_PROVIDERS,
  SF_TREEMAP_SELECTION_PROVIDERS,
  SfTreeMapComponent,
  type SfTreeMapLayout,
} from './sf-treemap';

const LAYOUTS = ['Squarified', 'SliceAndDiceHorizontal', 'SliceAndDiceVertical', 'SliceAndDiceAuto'] as const satisfies readonly SfTreeMapLayout[];

const ROWS = [
  { category: 'เอกสาร', name: 'ร่าง', value: 18 },
  { category: 'เอกสาร', name: 'ตรวจ', value: 12 },
  { category: 'เอกสาร', name: 'ปิดงาน', value: 7 },
  { category: 'รายงาน', name: 'สัปดาห์', value: 15 },
  { category: 'รายงาน', name: 'ไตรมาส', value: 9 },
  { category: 'รายงาน', name: 'ซ้ำ', value: 6 },
];

const LEVELS: LevelSettingsModel[] = [{ groupPath: 'category', groupGap: 4 }];

@Component({
  selector: 'app-sf-treemap-catalog-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfTreeMapComponent, CatalogVariants, CatalogVariant],
  providers: [...SF_TREEMAP_SELECTION_PROVIDERS, ...SF_TREEMAP_EXPORT_PROVIDERS],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="ตามตัวเลือก">
        <app-sf-treemap
          [data]="rows"
          weightValuePath="value"
          colorValuePath="value"
          labelPath="name"
          [levels]="levels"
          [layout]="layout()"
          [drillDown]="drill()"
          [selection]="selection()"
          height="280px"
          motion="none"
          (itemSelected)="onItem($event)"
          (drillStart)="onDrill($event)"
        />
        <p class="fine">{{ note() }}</p>
      </app-catalog-variant>
      <app-catalog-variant label="หั่นแนวตั้ง">
        <app-sf-treemap
          [data]="rows"
          weightValuePath="value"
          colorValuePath="value"
          labelPath="name"
          [levels]="levels"
          layout="SliceAndDiceVertical"
          [drillDown]="false"
          [selection]="false"
          height="220px"
          motion="none"
        />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `.fine { margin: var(--space-2) 0 0; color: var(--muted); font-size: var(--text-sm); }`,
})
export class SfTreeMapCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext, { optional: true }) as SfCatalogToggleSource | null;
  protected readonly rows = ROWS;
  protected readonly levels = LEVELS;
  protected readonly note = signal('เลือกหรือเจาะกลุ่มเพื่อดูรายการ');
  protected readonly layout = computed(() => catalogOneOf(this.ctx, 'layout', LAYOUTS, 'Squarified'));
  protected readonly drill = computed(() => catalogOn(this.ctx, 'drillDown', true));
  protected readonly selection = computed(() => catalogOn(this.ctx, 'selection', true));

  protected onItem(event: IItemSelectedEventArgs): void {
    const row = event.items[0] as { name?: string } | undefined;
    this.note.set(row?.name ?? 'เลือกแล้ว');
  }

  protected onDrill(event: IDrillStartEventArgs): void {
    const row = event.item as { name?: string; category?: string };
    const name = row?.name || row?.category;
    this.note.set(name ? `เจาะ ${name}` : 'เจาะกลุ่ม');
  }
}
