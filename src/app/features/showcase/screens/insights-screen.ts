import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { type IChangedEventArgs } from '@syncfusion/ej2-angular-charts';
import { type IDataOptions } from '@syncfusion/ej2-angular-pivotview';
import { type LevelSettingsModel } from '@syncfusion/ej2-angular-treemap';
import { SfChart3DComponent, type SfChart3DSeries } from '../../../shared/sf/sf-chart-3d/sf-chart-3d';
import { SfCircularChart3DComponent, type SfCircularChart3DPoint } from '../../../shared/sf/sf-circular-chart-3d/sf-circular-chart-3d';
import { SfHeatMapComponent } from '../../../shared/sf/sf-heatmap/sf-heatmap';
import { SfMapsComponent, type SfMapColorBand, type SfMapMarker } from '../../../shared/sf/sf-maps/sf-maps';
import { SfPivotTableComponent, type SfPivotTableOptions } from '../../../shared/sf/sf-pivot-table/sf-pivot-table';
import { SfRangeSelectorComponent } from '../../../shared/sf/sf-range-selector/sf-range-selector';
import { SF_SANKEY_GAP, SfSankeyComponent, type SfSankeyLink, type SfSankeyNode } from '../../../shared/sf/sf-sankey/sf-sankey';
import { SfSmithChartComponent, type SfSmithPoint } from '../../../shared/sf/sf-smith-chart/sf-smith-chart';
import { SfStockChartComponent, type SfStockSeries } from '../../../shared/sf/sf-stock-chart/sf-stock-chart';
import { SfTreeMapComponent } from '../../../shared/sf/sf-treemap/sf-treemap';
import { SectionCardComponent } from '../../../shared/ui/section-card/section-card';

const TEAMS = ['แพลตฟอร์ม', 'ปฏิบัติการ', 'เอกสาร'] as const;
const DAYS = ['จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.'] as const;
const KINDS = ['คำขอ', 'ตรวจ', 'ปิดงาน'] as const;

const PIVOT_ROWS = TEAMS.flatMap((team, teamIndex) =>
  DAYS.flatMap((day, dayIndex) =>
    KINDS.map((kind, kindIndex) => ({
      team,
      day,
      kind,
      load: 6 + ((teamIndex + 2) * (dayIndex + 1) + kindIndex * 3) % 14,
    })),
  ),
);

const PIVOT_SETTINGS: IDataOptions = {
  dataSource: PIVOT_ROWS,
  expandAll: true,
  rows: [{ name: 'team', caption: 'ทีม' }],
  columns: [{ name: 'day', caption: 'วัน' }],
  values: [{ name: 'load', caption: 'ภาระ' }],
  filters: [{ name: 'kind', caption: 'ประเภท' }],
  formatSettings: [{ name: 'load', format: 'N0' }],
};

const PIVOT_OPTIONS: SfPivotTableOptions = {
  height: 260,
  motion: 'none',
  showFieldList: false,
  showGroupingBar: false,
  view: 'Table',
};

const HEAT = [
  [12, 18, 15, 22, 19],
  [9, 14, 16, 11, 13],
  [7, 8, 12, 10, 9],
];

const HEAT_PALETTE = [
  { color: '#dbeafe', value: 0, label: 'เบา' },
  { color: '#3154cc', value: 12, label: 'ปกติ' },
  { color: '#1e1b4b', value: 20, label: 'แน่น' },
];

const WEEK_BARS: object[] = [
  { x: 'จ.', inbound: 18, closed: 11 },
  { x: 'อ.', inbound: 22, closed: 16 },
  { x: 'พ.', inbound: 15, closed: 14 },
  { x: 'พฤ.', inbound: 24, closed: 19 },
  { x: 'ศ.', inbound: 19, closed: 17 },
];

const CHART3D_SERIES: SfChart3DSeries[] = [
  { type: 'Column', dataSource: WEEK_BARS, xName: 'x', yName: 'inbound', name: 'เข้าใหม่' },
  { type: 'Column', dataSource: WEEK_BARS, xName: 'x', yName: 'closed', name: 'ปิดแล้ว' },
];

const TEAM_SLICES: SfCircularChart3DPoint[] = [
  { x: 'แพลตฟอร์ม', y: 42 },
  { x: 'ปฏิบัติการ', y: 31 },
  { x: 'เอกสาร', y: 18 },
];

const TREE_ROWS = [
  { group: 'คำขอ', name: 'ใหม่', value: 18 },
  { group: 'คำขอ', name: 'ซ้ำ', value: 6 },
  { group: 'ตรวจ', name: 'รอบแรก', value: 14 },
  { group: 'ตรวจ', name: 'ทวน', value: 9 },
  { group: 'ปิดงาน', name: 'ตรงเวลา', value: 16 },
  { group: 'ปิดงาน', name: 'เลื่อน', value: 5 },
];

const TREE_LEVELS: LevelSettingsModel[] = [{ groupPath: 'group', groupGap: 3 }];

interface RegionMock {
  name: string;
  west: number;
  south: number;
  east: number;
  north: number;
  density: number;
}

const REGIONS: RegionMock[] = [
  { name: 'เชียงใหม่', west: 98.4, south: 18.2, east: 99.6, north: 19.4, density: 42 },
  { name: 'ขอนแก่น', west: 102.4, south: 16.0, east: 103.4, north: 16.9, density: 55 },
  { name: 'กรุงเทพมหานคร', west: 100.3, south: 13.5, east: 100.9, north: 14.0, density: 86 },
  { name: 'สงขลา', west: 100.2, south: 6.7, east: 101.1, north: 7.5, density: 31 },
];

const MAP_SHAPES = {
  type: 'FeatureCollection',
  features: REGIONS.map((region) => ({
    type: 'Feature',
    properties: { name: region.name },
    geometry: {
      type: 'Polygon',
      coordinates: [[
        [region.west, region.south],
        [region.east, region.south],
        [region.east, region.north],
        [region.west, region.north],
        [region.west, region.south],
      ]],
    },
  })),
};

const MAP_DATA = REGIONS.map(({ name, density }) => ({ name, density }));

const MAP_MARKERS: SfMapMarker[] = REGIONS.map((region) => ({
  name: region.name,
  latitude: (region.south + region.north) / 2,
  longitude: (region.west + region.east) / 2,
}));

const MAP_BANDS: SfMapColorBand[] = [
  { from: 0, to: 40, color: '#c7d2fe', label: 'เบา' },
  { from: 40, to: 70, color: '#6366f1', label: 'กลาง' },
  { from: 70, to: 100, color: '#312e81', label: 'แน่น' },
];

const SMITH_POINTS: SfSmithPoint[] = [
  { resistance: 48, reactance: 18, tooltip: 'ช่องคำขอ' },
  { resistance: 72, reactance: -12, tooltip: 'ช่องตรวจ' },
  { resistance: 36, reactance: 28, tooltip: 'ช่องเอกสาร' },
  { resistance: 90, reactance: 6, tooltip: 'ช่องปิดงาน' },
];

const SANKEY_NODES: SfSankeyNode[] = [
  { id: 'intake', label: 'รับเรื่อง' },
  { id: 'draft', label: 'ร่าง' },
  { id: 'review', label: 'ตรวจ' },
  { id: 'done', label: 'ปิด' },
];

const SANKEY_LINKS: SfSankeyLink[] = [
  { source: 'intake', target: 'draft', value: 22 },
  { source: 'intake', target: 'review', value: 8 },
  { source: 'draft', target: 'review', value: 16 },
  { source: 'review', target: 'done', value: 19 },
];

const LOAD_SERIES = loadSeries(40);

@Component({
  selector: 'app-showcase-insights-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SectionCardComponent,
    SfPivotTableComponent,
    SfHeatMapComponent,
    SfStockChartComponent,
    SfRangeSelectorComponent,
    SfTreeMapComponent,
    SfMapsComponent,
    SfChart3DComponent,
    SfCircularChart3DComponent,
    SfSmithChartComponent,
    SfSankeyComponent,
  ],
  template: `
    <app-section-card title="สรุปภาระตามทีม" subtitle="รายงานสัปดาห์ 7–11 ธ.ค. 2026 รวมคำขอ ตรวจ และปิดงาน" badge="รายสัปดาห์" badgeTone="info">
      <app-sf-pivot-table [dataSourceSettings]="pivotSettings" [options]="pivotOptions" />
    </app-section-card>

    <div class="split">
      <app-section-card title="ความหนาแน่นรายวัน" subtitle="แถวคือทีม คอลัมน์คือวันทำการ" [delay]="40">
        <app-sf-heatmap
          [data]="heat"
          [xLabels]="days"
          [yLabels]="teams"
          [showLabels]="true"
          paletteType="Gradient"
          [palette]="heatPalette"
          [tooltip]="true"
          [selection]="false"
          height="250px"
          motion="none"
        />
      </app-section-card>

      <app-section-card title="แนวโน้ม 8 สัปดาห์" subtitle="เส้นภาระ แล้วลากช่วงด้านล่างเพื่อดูกรอบเวลา" [delay]="60">
        <app-sf-stock-chart
          [series]="stockSeries"
          [periodSelector]="false"
          [rangeNavigator]="false"
          [crosshair]="true"
          height="240px"
          motion="none"
        />
        <app-sf-range-selector
          [data]="loadSeries"
          xName="x"
          yName="y"
          valueType="DateTime"
          seriesType="Area"
          height="130px"
          motion="none"
          (changed)="onRange($event)"
        />
        <p class="fine range-note">{{ rangeNote() }}</p>
      </app-section-card>
    </div>

    <div class="mosaic">
      <app-section-card title="สัดส่วนประเภทงาน" subtitle="ขนาดตามจำนวนเรื่อง" variant="nested" [delay]="80">
        <app-sf-treemap
          [data]="treeRows"
          weightValuePath="value"
          colorValuePath="value"
          labelPath="name"
          [levels]="treeLevels"
          layout="Squarified"
          [drillDown]="false"
          [selection]="false"
          height="220px"
          motion="none"
        />
      </app-section-card>

      <app-section-card title="ภาระตามพื้นที่" subtitle="สี่จุดตัวอย่างในสัปดาห์นี้" variant="nested" [delay]="90">
        <app-sf-maps
          [shapeData]="mapShapes"
          shapePropertyPath="name"
          [data]="mapData"
          colorValuePath="density"
          [colorMapping]="mapBands"
          [markers]="mapMarkers"
          [zoom]="false"
          projection="Mercator"
          height="230px"
          motion="none"
        />
      </app-section-card>

      <app-section-card title="เข้าใหม่เทียบปิด" subtitle="แท่งสามมิติของวันทำการ" variant="nested" [delay]="100">
        <app-sf-chart-3d
          [series]="chart3dSeries"
          [rotation]="8"
          [tilt]="6"
          [depth]="40"
          [enableRotation]="true"
          height="230px"
          motion="none"
        />
      </app-section-card>

      <app-section-card title="ส่วนแบ่งทีม" subtitle="พายสามมิติของภาระรวม" variant="nested" [delay]="110">
        <app-sf-circular-chart-3d
          [data]="teamSlices"
          innerRadius="46%"
          [explode]="false"
          [tilt]="8"
          [depth]="22"
          [enableRotation]="false"
          [dataLabels]="false"
          height="210px"
          motion="none"
        />
      </app-section-card>

      <app-section-card title="จุดสมดุลช่องทาง" subtitle="สมิธชาร์ตของช่องสัญญาณประจำสัปดาห์" variant="nested" [delay]="120">
        <app-sf-smith-chart [points]="smithPoints" renderType="Impedance" [markers]="true" [dataLabels]="false" height="210px" motion="none" />
      </app-section-card>

      <app-section-card title="เส้นทางงาน" subtitle="แผนภาพแซงกี้ยังไม่มาในชุดนี้" badge="ช่องว่าง" badgeTone="secondary" variant="nested" [delay]="130">
        <app-sf-sankey [nodes]="sankeyNodes" [links]="sankeyLinks" height="160px" motion="none" />
        <p class="fine gap">แซงกี้ไม่มีใน Syncfusion {{ gap.checkedVersion }} จึงยังไม่แสดงแผนภาพเส้นทางงาน</p>
      </app-section-card>
    </div>
  `,
  styles: `
    :host { display: grid; gap: var(--space-3-5); min-width: 0; }
    .split, .mosaic { display: grid; gap: var(--space-3-5); min-width: 0; align-items: start; }
    .split { grid-template-columns: 1.05fr 0.95fr; }
    .mosaic { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .range-note, .gap { margin-top: var(--space-2); }
    @media (max-width: 900px) {
      .split, .mosaic { grid-template-columns: 1fr; }
    }
  `,
})
export class ShowcaseInsightsScreen {
  protected readonly gap = SF_SANKEY_GAP;
  protected readonly pivotSettings = PIVOT_SETTINGS;
  protected readonly pivotOptions = PIVOT_OPTIONS;
  protected readonly heat = HEAT;
  protected readonly days = DAYS;
  protected readonly teams = TEAMS;
  protected readonly heatPalette = HEAT_PALETTE;
  protected readonly loadSeries = LOAD_SERIES;
  protected readonly stockSeries: SfStockSeries[] = [
    {
      type: 'Line',
      dataSource: LOAD_SERIES,
      xName: 'date',
      yName: 'close',
      open: 'open',
      high: 'high',
      low: 'low',
      close: 'close',
      name: 'ภาระ',
    },
  ];
  protected readonly treeRows = TREE_ROWS;
  protected readonly treeLevels = TREE_LEVELS;
  protected readonly mapShapes = MAP_SHAPES;
  protected readonly mapData = MAP_DATA;
  protected readonly mapBands = MAP_BANDS;
  protected readonly mapMarkers = MAP_MARKERS;
  protected readonly chart3dSeries = CHART3D_SERIES;
  protected readonly teamSlices = TEAM_SLICES;
  protected readonly smithPoints = SMITH_POINTS;
  protected readonly sankeyNodes = SANKEY_NODES;
  protected readonly sankeyLinks = SANKEY_LINKS;
  protected readonly rangeNote = signal('ลากขอบเพื่อเลือกช่วงภาระ');

  protected onRange(event: IChangedEventArgs): void {
    this.rangeNote.set(`${formatBound(event.start)} – ${formatBound(event.end)}`);
  }
}

function loadSeries(count: number): object[] {
  const start = new Date(2026, 10, 2);
  let level = 46;
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    const open = level;
    const close = Math.round((level + ((index % 5) - 2) * 1.7) * 10) / 10;
    level = close;
    return {
      x: date,
      date,
      y: close,
      open,
      close,
      high: Math.max(open, close) + 2.2,
      low: Math.max(8, Math.min(open, close) - 1.8),
    };
  });
}

function formatBound(value: unknown): string {
  if (value instanceof Date) return value.toLocaleDateString('th-TH');
  return value == null ? '' : String(value);
}
