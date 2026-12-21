import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { type ISelectedEventArgs } from '@syncfusion/ej2-angular-heatmap';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { catalogOn, catalogOneOf, type SfCatalogToggleSource } from '../sf-catalog-demo';
import { SfHeatMapComponent, type SfHeatMapCellType, type SfHeatMapPaletteType } from './sf-heatmap';

const CELL_TYPES = ['Rect', 'Bubble'] as const satisfies readonly SfHeatMapCellType[];
const PALETTES = ['Gradient', 'Fixed'] as const satisfies readonly SfHeatMapPaletteType[];

const DATA = [
  [12, 18, 9, 15],
  [7, 22, 14, 11],
  [16, 11, 20, 8],
  [10, 19, 13, 24],
];

const X_LABELS = ['ร่าง', 'ตรวจ', 'รอ', 'เสร็จ'];
const Y_LABELS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.'];

@Component({
  selector: 'app-sf-heatmap-catalog-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfHeatMapComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="ตามตัวเลือก">
        <app-sf-heatmap
          [data]="data"
          [xLabels]="xLabels"
          [yLabels]="yLabels"
          [cellType]="cellType()"
          [showLabels]="labels()"
          [paletteType]="paletteType()"
          [tooltip]="tooltip()"
          [selection]="selection()"
          height="260px"
          motion="none"
          (cellSelected)="onCell($event)"
        />
        <p class="fine">{{ note() }}</p>
      </app-catalog-variant>
      <app-catalog-variant label="ช่องฟอง">
        <app-sf-heatmap
          [data]="data"
          [xLabels]="xLabels"
          [yLabels]="yLabels"
          cellType="Bubble"
          [showLabels]="true"
          paletteType="Gradient"
          [tooltip]="true"
          [selection]="false"
          height="220px"
          motion="none"
        />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `.fine { margin: var(--space-2) 0 0; color: var(--muted); font-size: var(--text-sm); }`,
})
export class SfHeatMapCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext, { optional: true }) as SfCatalogToggleSource | null;
  protected readonly data = DATA;
  protected readonly xLabels = X_LABELS;
  protected readonly yLabels = Y_LABELS;
  protected readonly note = signal('ยังไม่ได้เลือกช่อง');
  protected readonly cellType = computed(() => catalogOneOf(this.ctx, 'cellType', CELL_TYPES, 'Rect'));
  protected readonly paletteType = computed(() => catalogOneOf(this.ctx, 'paletteType', PALETTES, 'Gradient'));
  protected readonly labels = computed(() => catalogOn(this.ctx, 'labels', true));
  protected readonly tooltip = computed(() => catalogOn(this.ctx, 'tooltip', true));
  protected readonly selection = computed(() => catalogOn(this.ctx, 'selection', true));

  protected onCell(event: ISelectedEventArgs): void {
    this.note.set(event.data.length ? `เลือก ${event.data.length} ช่อง` : 'ยังไม่ได้เลือกช่อง');
  }
}
