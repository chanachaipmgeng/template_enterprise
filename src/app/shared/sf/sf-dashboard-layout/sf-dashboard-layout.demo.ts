import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { type PanelModel } from '@syncfusion/ej2-layouts';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { SfDashboardLayoutComponent, type SfDashboardOptions, type SfDashboardPanel } from './sf-dashboard-layout';

const PANELS: SfDashboardPanel[] = [
  { id: 'open', row: 0, col: 0, sizeX: 2, sizeY: 1, header: 'งานค้าง', content: '12 รายการ' },
  { id: 'doing', row: 0, col: 2, sizeX: 2, sizeY: 1, header: 'กำลังทำ', content: '5 รายการ' },
  { id: 'done', row: 0, col: 4, sizeX: 2, sizeY: 1, header: 'เสร็จ', content: '28 รายการ' },
  { id: 'week', row: 1, col: 0, sizeX: 4, sizeY: 2, header: 'สรุปสัปดาห์', content: 'ตัวเลขรวมสามแผนก' },
  { id: 'note', row: 1, col: 4, sizeX: 2, sizeY: 2, header: 'บันทึก', content: 'ไม่มีกำหนดส่งวันนี้' },
];

const LOCKED: SfDashboardPanel[] = [
  { id: 'lock-open', row: 0, col: 0, sizeX: 3, sizeY: 1, header: 'งานค้าง', content: '12 รายการ' },
  { id: 'lock-doing', row: 0, col: 3, sizeX: 3, sizeY: 1, header: 'กำลังทำ', content: '5 รายการ' },
  { id: 'lock-week', row: 1, col: 0, sizeX: 6, sizeY: 1, header: 'สรุปสัปดาห์', content: 'ตัวเลขรวมสามแผนก' },
];

@Component({
  selector: 'app-catalog-dashboard-layout-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfDashboardLayoutComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="ลากได้">
        <app-sf-dashboard-layout
          [panels]="panels"
          [columns]="6"
          [allowDragging]="true"
          [allowResizing]="true"
          [allowFloating]="true"
          [showGridLines]="true"
          height="520px"
          [contentTemplate]="panelTpl"
          [options]="options()"
          motion="none"
          (layoutChange)="onLayout($event)"
        />
        <p class="fine">{{ note() }}</p>
      </app-catalog-variant>
      <app-catalog-variant label="คงที่">
        <app-sf-dashboard-layout
          [panels]="locked"
          [columns]="6"
          [allowDragging]="false"
          [allowResizing]="false"
          [allowFloating]="false"
          [showGridLines]="false"
          height="280px"
          [contentTemplate]="panelTpl"
          motion="none"
        />
      </app-catalog-variant>
    </app-catalog-variants>
    <ng-template #panelTpl let-panel>
      <p class="body">{{ panel.content }}</p>
    </ng-template>
  `,
  styles: `
    .body { margin: 0; }
    .fine { margin: var(--space-2) 0 0; color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class DashboardLayoutCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly panels = PANELS;
  protected readonly locked = LOCKED;
  protected readonly note = signal('ลากหรือปรับขนาดแผงเพื่อดูการจัดวาง');
  protected readonly options = computed(() => this.ctx.options() as SfDashboardOptions);

  protected onLayout(panels: PanelModel[]): void {
    const placed = panels.map((panel) => `${panel.id} (${panel.row},${panel.col})`).join(' · ');
    this.note.set(placed || `จัดวาง ${panels.length} แผง`);
  }
}
