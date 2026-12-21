import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { type PanelModel } from '@syncfusion/ej2-layouts';
import { SfArcGaugeComponent, type SfArcGaugeRange } from '../../../shared/sf/sf-arc-gauge/sf-arc-gauge';
import { SfBulletChartComponent, type SfBulletRange, type SfBulletRow } from '../../../shared/sf/sf-bullet-chart/sf-bullet-chart';
import { SfChartComponent } from '../../../shared/sf/sf-chart/sf-chart';
import { SfCircularGaugeComponent } from '../../../shared/sf/sf-circular-gauge/sf-circular-gauge';
import { SfDashboardLayoutComponent, type SfDashboardPanel } from '../../../shared/sf/sf-dashboard-layout/sf-dashboard-layout';
import { SfLinearGaugeComponent } from '../../../shared/sf/sf-linear-gauge/sf-linear-gauge';
import { SfProgressBarComponent } from '../../../shared/sf/sf-progress-bar/sf-progress-bar';
import { SfSparklineComponent, type SfSparklineRangeBand } from '../../../shared/sf/sf-sparkline/sf-sparkline';
import { KpiStatCardComponent } from '../../../shared/ui/kpi-stat/kpi-stat';
import { SectionCardComponent } from '../../../shared/ui/section-card/section-card';
import { AREA_SERIES } from '../fixtures';

const GAUGE_PANELS: SfDashboardPanel[] = [
  { id: 'bullet', row: 0, col: 0, sizeX: 4, sizeY: 2, header: 'เป้าตามประเภท' },
  { id: 'dial', row: 0, col: 4, sizeX: 2, sizeY: 2, header: 'ความพร้อมทีม' },
  { id: 'arc', row: 2, col: 0, sizeX: 2, sizeY: 2, header: 'SLA ตรงเวลา' },
  { id: 'linear', row: 2, col: 2, sizeX: 4, sizeY: 2, header: 'คิวที่ไหล' },
  { id: 'spark', row: 4, col: 0, sizeX: 3, sizeY: 2, header: 'จังหวะปิดงาน' },
  { id: 'progress', row: 4, col: 3, sizeX: 3, sizeY: 2, header: 'ความคืบคิว' },
];

const BULLET_ROWS: SfBulletRow[] = [
  { value: 72, target: 80, category: 'คำขอ' },
  { value: 54, target: 70, category: 'ตรวจ' },
  { value: 81, target: 75, category: 'ปิดงาน' },
];

const BULLET_RANGES: SfBulletRange[] = [
  { end: 40, name: 'ต่ำ' },
  { end: 70, name: 'กลาง' },
  { end: 100, name: 'สูง' },
];

const ARC_RANGES: SfArcGaugeRange[] = [
  { start: 0, end: 60, color: '#fb7185' },
  { start: 60, end: 85, color: '#fbbf24' },
  { start: 85, end: 100, color: '#34d399' },
];

const METER_RANGES = [
  { start: 0, end: 45, color: '#fb7185' },
  { start: 45, end: 75, color: '#fbbf24' },
  { start: 75, end: 100, color: '#34d399' },
];

const SPARK_BAND: SfSparklineRangeBand = { start: 24, end: 36, color: '#94a3b8', opacity: 0.2 };

@Component({
  selector: 'app-showcase-kpi-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SectionCardComponent,
    KpiStatCardComponent,
    SfChartComponent,
    SfDashboardLayoutComponent,
    SfSparklineComponent,
    SfBulletChartComponent,
    SfArcGaugeComponent,
    SfCircularGaugeComponent,
    SfLinearGaugeComponent,
    SfProgressBarComponent,
  ],
  template: `
    <app-section-card title="ตัวชี้วัดวันนี้" subtitle="งานค้าง งานที่ปิด และ SLA ของทีมปฏิบัติการ" badge="ปฏิบัติการ" badgeTone="info">
      <div class="pw-kpi-grid-4">
        <app-kpi-stat
          title="งานค้าง"
          [value]="17"
          hint="รายการเปิด"
          accent="info"
          layout="icon-end"
          iconCss="e-icons e-edit"
          trendValue="+3"
          trendDirection="up"
          trendLabel="เทียบจันทร์"
          [progress]="48"
          [sparklineData]="openSpark"
        />
        <app-kpi-stat
          title="ปิดสัปดาห์นี้"
          [value]="40"
          hint="ปิดในรอบนี้"
          accent="success"
          layout="icon-end"
          iconCss="e-icons e-check"
          badge="เป้า"
          badgeTone="success"
          trendValue="+6"
          trendDirection="up"
          [progress]="76"
          [sparklineData]="doneSpark"
        />
        <app-kpi-stat
          title="รอตรวจ"
          [value]="6"
          hint="รอผู้ดูแล"
          accent="warning"
          layout="icon-start"
          iconCss="e-icons e-clock"
          trendValue="-1"
          trendDirection="down"
          [progress]="22"
          [sparklineData]="reviewSpark"
          sparklineType="Line"
        />
        <app-kpi-stat
          title="SLA ตรงเวลา"
          [value]="86"
          hint="เปอร์เซ็นต์ของคิว"
          accent="teal"
          layout="stack"
          iconCss="e-icons e-chart"
          trendValue="คงที่"
          trendDirection="flat"
          [progress]="86"
          [sparklineData]="slaSpark"
          sparklineType="Column"
        />
      </div>
    </app-section-card>

    <app-section-card title="ปริมาณเข้าชมและงานสำเร็จ" subtitle="จันทร์ถึงศุกร์ จากชุดกราฟตัวอย่าง" [delay]="40">
      <app-sf-chart [series]="areaSeries" height="240px" motion="none" />
      <div class="sparks">
        <div>
          <p class="fine">จังหวะปิดงาน 12 วัน</p>
          <app-sf-sparkline [data]="doneSpark" type="Area" height="56px" fill="#0d9488" [tooltip]="true" motion="none" />
        </div>
        <div>
          <p class="fine">เทียบแถบเป้า</p>
          <app-sf-sparkline
            [data]="openSpark"
            type="Column"
            height="56px"
            fill="#3154cc"
            [rangeBand]="sparkBand"
            [tooltip]="true"
            motion="none"
          />
        </div>
      </div>
    </app-section-card>

    <app-section-card title="มาตรวัดภาระ" subtitle="ลากที่หัวแผงเพื่อจัดใหม่" [delay]="80">
      <p class="fine board-note">{{ layoutNote() }}</p>
      <div class="gauge-board">
        <app-sf-dashboard-layout
          [panels]="panels"
          [columns]="6"
          [cellSpacing]="spacing"
          [cellAspectRatio]="0.85"
          [allowDragging]="true"
          [allowResizing]="false"
          [allowFloating]="true"
          [showGridLines]="false"
          draggableHandle=".e-panel-header"
          height="auto"
          [contentTemplate]="gaugeTpl"
          motion="none"
          (layoutChange)="onLayout($event)"
        />
      </div>
      <ng-template #gaugeTpl let-panel>
        <div class="gauge">
          @switch (panel.id) {
            @case ('bullet') {
              <app-sf-bullet-chart
                [data]="bulletRows"
                [ranges]="bulletRanges"
                orientation="Horizontal"
                [minimum]="0"
                [maximum]="100"
                height="150px"
                motion="none"
              />
            }
            @case ('dial') {
              <app-sf-circular-gauge
                [value]="78"
                [minimum]="0"
                [maximum]="100"
                pointerType="Needle"
                [ranges]="meterRanges"
                [annotations]="dialMark"
                height="180px"
                motion="none"
              />
            }
            @case ('arc') {
              <app-sf-arc-gauge
                [value]="86"
                [minimum]="0"
                [maximum]="100"
                [ranges]="arcRanges"
                centerLabel="86%"
                height="170px"
                motion="none"
              />
            }
            @case ('linear') {
              <app-sf-linear-gauge
                [value]="64"
                [minimum]="0"
                [maximum]="100"
                orientation="Horizontal"
                pointerType="Bar"
                [ranges]="meterRanges"
                height="110px"
                motion="none"
              />
            }
            @case ('spark') {
              <app-sf-sparkline [data]="doneSpark" type="Line" height="64px" fill="#0d9488" [markers]="true" [tooltip]="true" motion="none" />
            }
            @case ('progress') {
              <div class="meters">
                <div class="meter">
                  <span class="fine">คิวตรวจ</span>
                  <app-sf-progress-bar kind="Linear" [value]="72" [showLabel]="true" tone="Info" motion="none" />
                </div>
                <div class="meter">
                  <span class="fine">คิวเอกสาร</span>
                  <app-sf-progress-bar kind="Linear" [value]="48" [secondaryProgress]="70" [showLabel]="true" tone="Warning" motion="none" />
                </div>
                <div class="meter">
                  <span class="fine">ส่งต่อแล้ว</span>
                  <app-sf-progress-bar kind="Linear" [value]="86" [segmentCount]="6" [showLabel]="true" tone="Success" motion="none" />
                </div>
              </div>
            }
          }
        </div>
      </ng-template>
    </app-section-card>
  `,
  styles: `
    :host { display: grid; gap: var(--space-3-5); min-width: 0; }
    .sparks {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: var(--space-3);
      margin-top: var(--space-2-5);
    }
    .board-note { margin-bottom: var(--space-2); }
    .gauge-board { min-height: 640px; min-width: 0; }
    .gauge-board ::ng-deep app-motion-wrapper,
    .gauge-board ::ng-deep .motion-wrap { height: auto; }
    .gauge { min-width: 0; padding: var(--space-1) var(--space-2) var(--space-2); }
    .meters { display: grid; gap: var(--space-2-5); }
    .meter { display: grid; gap: var(--space-1); }
    @media (max-width: 720px) {
      .sparks { grid-template-columns: 1fr; }
    }
  `,
})
export class ShowcaseKpiScreen {
  protected readonly areaSeries = AREA_SERIES;
  protected readonly panels = GAUGE_PANELS;
  protected readonly spacing = [8, 8];
  protected readonly openSpark = [11, 14, 13, 16, 15, 18, 17];
  protected readonly doneSpark = [22, 28, 26, 34, 31, 38, 40];
  protected readonly reviewSpark = [9, 8, 7, 8, 6, 7, 6];
  protected readonly slaSpark = [80, 82, 79, 84, 86, 85, 86];
  protected readonly bulletRows = BULLET_ROWS;
  protected readonly bulletRanges = BULLET_RANGES;
  protected readonly arcRanges = ARC_RANGES;
  protected readonly meterRanges = METER_RANGES;
  protected readonly sparkBand = SPARK_BAND;
  protected readonly dialMark = [{ content: '78', angle: 0, radius: '0%', zIndex: '1' }];
  protected readonly layoutNote = signal('ลากหัวแผงเพื่อจัดมาตรวัดใหม่');

  protected onLayout(panels: PanelModel[]): void {
    this.layoutNote.set(panels.length ? `จัดแล้ว ${panels.length} แผง` : 'ลากหัวแผงเพื่อจัดมาตรวัดใหม่');
  }
}
