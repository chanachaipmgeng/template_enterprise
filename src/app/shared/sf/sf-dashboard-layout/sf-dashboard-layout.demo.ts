import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { type PanelModel } from '@syncfusion/ej2-layouts';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { SfDashboardLayoutComponent, type SfDashboardOptions, type SfDashboardPanel } from './sf-dashboard-layout';

const PANELS: SfDashboardPanel[] = [
  { id: 'open', row: 0, col: 0, sizeX: 2, sizeY: 1, header: 'งานค้าง', content: '12 รายการ' },
  { id: 'doing', row: 0, col: 2, sizeX: 2, sizeY: 1, header: 'กำลังทำ', content: '5 รายการ' },
  { id: 'done', row: 0, col: 4, sizeX: 2, sizeY: 1, header: 'เสร็จ', content: '28 รายการ' },
  { id: 'week', row: 1, col: 0, sizeX: 4, sizeY: 2, header: 'สรุปสัปดาห์', content: 'ตัวเลขรวมสามแผนก' },
  { id: 'note', row: 1, col: 4, sizeX: 2, sizeY: 2, header: 'บันทึก', content: 'ไม่มีกำหนดส่งวันนี้' },
];

@Component({
  selector: 'app-catalog-dashboard-layout-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfDashboardLayoutComponent],
  template: `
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
    <ng-template #panelTpl let-panel>
      <p class="body">{{ panel.content }}</p>
    </ng-template>
  `,
  styles: `
    .body { margin: 0; }
    .fine { margin: 8px 0 0; color: var(--muted); font-size: 13px; }
  `,
})
export class DashboardLayoutCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly panels = PANELS;
  protected readonly note = signal('ลากหรือปรับขนาดแผงเพื่อดูการจัดวาง');
  protected readonly options = computed(() => this.ctx.options() as SfDashboardOptions);

  protected onLayout(panels: PanelModel[]): void {
    const placed = panels.map((panel) => `${panel.id} (${panel.row},${panel.col})`).join(' · ');
    this.note.set(placed || `จัดวาง ${panels.length} แผง`);
  }
}
