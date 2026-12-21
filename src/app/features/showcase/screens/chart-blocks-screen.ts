import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  ChartActivityBarComponent,
  ChartAreaGradientComponent,
  ChartDualAxisComponent,
  ChartExpenseSplitComponent,
  ChartRevenueBarComponent,
  ChartScatterClusterComponent,
  ChartTrendLineComponent,
  type ChartActivityRow,
  type ChartCluster,
  type ChartDualRow,
  type ChartExpenseCategory,
  type ChartMetric,
  type ChartOption,
  type ChartRevenueRow,
  type ChartTrendPoint,
} from '../../../shared/ui';

interface ChartCase {
  id: string;
  title: string;
  description: string;
  snippet: string;
}

const CASES: readonly ChartCase[] = [
  {
    id: 'revenue',
    title: 'แท่งรายได้พร้อมตัวเลขหลัก',
    description:
      'ยอดรวมของช่วงนี้และเปอร์เซ็นต์ที่เปลี่ยนจากช่วงก่อน แท่งคู่เทียบสองช่วง คำอธิบายสีอยู่ด้านขวา กดที่คำอธิบายเพื่อซ่อนหรือแสดงชุดข้อมูล',
    snippet: `<app-chart-revenue-bar title="รายได้" [rows]="rows" currentLabel="สัปดาห์นี้" previousLabel="สัปดาห์ก่อน" deltaLabel="เทียบสัปดาห์ก่อน" />`,
  },
  {
    id: 'expense',
    title: 'ค่าใช้จ่ายรายวันกับสัดส่วน',
    description: 'แท่งซ้อนตามหมวดรายวัน คู่กับโดนัทสัดส่วนของหมวดเดียวกัน คำอธิบายสีชุดเดียวคุมทั้งสองกราฟและแสดงยอดแต่ละหมวด',
    snippet: `<app-chart-expense-split title="ค่าใช้จ่ายรายวัน" [days]="days" [categories]="categories" totalLabel="รวมทั้งหมด" />`,
  },
  {
    id: 'activity',
    title: 'กิจกรรมพร้อมตัวกรอง',
    description: 'แท่งซ้อนของสถานะงาน เลือกช่วงเวลาจากรายการด้านขวาบน ข้อมูลเปลี่ยนและกราฟวาดใหม่ คำอธิบายสีอยู่ด้านล่าง',
    snippet: `<app-chart-activity-bar title="ภาพรวมงาน" [categories]="cats" [filters]="filters" [rows]="rowsByFilter" />`,
  },
  {
    id: 'dual',
    title: 'แท่งกับเส้นสองแกน',
    description: 'แท่งใช้แกนซ้าย เส้นอัตรากำไรใช้แกนขวาเป็นเปอร์เซ็นต์ คำอธิบายสีอยู่ด้านบน เลือกปีจากรายการด้านขวาบน',
    snippet: `<app-chart-dual-axis title="รายได้กับอัตรากำไร" barLabel="รายได้" lineLabel="อัตรากำไร" [filters]="years" [rows]="rowsByYear" />`,
  },
  {
    id: 'line',
    title: 'เส้นแนวโน้มพร้อมสวิตช์ช่วงเวลา',
    description: 'ค่าล่าสุดและการเปลี่ยนแปลงตลอดช่วง เส้นโค้งมีจุดกำกับ สวิตช์ช่วงเวลามีตัวเลื่อนตามตัวเลือก',
    snippet: `<app-chart-trend-line title="ผู้ใช้งานรายวัน" seriesLabel="ผู้ใช้" [periods]="periods" [rows]="rowsByPeriod" />`,
  },
  {
    id: 'area',
    title: 'พื้นที่ไล่สี',
    description: 'พื้นที่โค้งไล่สีจางลงด้านล่างพร้อมเส้นทึบด้านบน สีมาจากพาเลตธีม จึงเปลี่ยนตามโหมดสว่างและมืด',
    snippet: `<app-chart-area-gradient title="การเข้าชม" [labels]="months" [metrics]="metrics" />`,
  },
  {
    id: 'scatter',
    title: 'จุดกระจายตามกลุ่ม',
    description: 'จุดแยกสีตามกลุ่มลูกค้า คำอธิบายสีด้านขวาแสดงจำนวนจุดและซ่อนกลุ่มได้ ชี้ที่จุดเพื่อดูค่า',
    snippet: `<app-chart-scatter-cluster title="กลุ่มลูกค้า" [clusters]="clusters" xTitle="จำนวนครั้งที่ซื้อ" yTitle="ยอดซื้อ (พันบาท)" />`,
  },
];

const WEEK = ['จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'] as const;
const MONTHS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.'] as const;

const REVENUE_ROWS: ChartRevenueRow[] = WEEK.map((x, i) => ({
  x,
  current: [182, 214, 168, 246, 231, 238][i]!,
  previous: [160, 198, 175, 211, 205, 214][i]!,
}));

const EXPENSE_DAYS = ['จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.', 'อา.'];
const EXPENSE_CATEGORIES: ChartExpenseCategory[] = [
  { id: 'food', label: 'อาหาร', values: [42, 38, 51, 45, 60, 72, 66] },
  { id: 'travel', label: 'เดินทาง', values: [18, 22, 15, 20, 24, 30, 12] },
  { id: 'shop', label: 'ช้อปปิ้ง', values: [0, 35, 12, 0, 48, 64, 22] },
  { id: 'bills', label: 'บิล', values: [25, 0, 0, 40, 0, 0, 18] },
];

const ACTIVITY_CATEGORIES: ChartOption[] = [
  { id: 'open', label: 'เปิดใหม่' },
  { id: 'doing', label: 'กำลังทำ' },
  { id: 'done', label: 'เสร็จ' },
];
const ACTIVITY_FILTERS: ChartOption[] = [
  { id: 'week', label: 'สัปดาห์นี้' },
  { id: 'month', label: 'เดือนนี้' },
];
const ACTIVITY_ROWS: Record<string, ChartActivityRow[]> = {
  week: [
    { x: 'จ.', open: 12, doing: 8, done: 14 },
    { x: 'อ.', open: 9, doing: 11, done: 17 },
    { x: 'พ.', open: 14, doing: 9, done: 12 },
    { x: 'พฤ.', open: 7, doing: 13, done: 20 },
    { x: 'ศ.', open: 10, doing: 6, done: 22 },
  ],
  month: [
    { x: 'สัปดาห์ 1', open: 52, doing: 38, done: 71 },
    { x: 'สัปดาห์ 2', open: 47, doing: 44, done: 83 },
    { x: 'สัปดาห์ 3', open: 61, doing: 40, done: 78 },
    { x: 'สัปดาห์ 4', open: 39, doing: 36, done: 96 },
  ],
};

const YEARS: ChartOption[] = [
  { id: '2025', label: 'ปี 2025' },
  { id: '2026', label: 'ปี 2026' },
];
const DUAL_ROWS: Record<string, ChartDualRow[]> = {
  '2025': MONTHS.map((x, i) => ({ x, bars: [120, 135, 128, 150, 162, 158, 171, 180][i]!, line: [18, 20, 19, 23, 25, 24, 27, 28][i]! })),
  '2026': MONTHS.map((x, i) => ({ x, bars: [150, 164, 158, 181, 195, 202, 214, 226][i]!, line: [22, 24, 23, 27, 30, 31, 33, 36][i]! })),
};

const PERIODS: ChartOption[] = [
  { id: '7', label: '7 วัน' },
  { id: '30', label: '30 วัน' },
  { id: '90', label: '90 วัน' },
];
const TREND_ROWS: Record<string, ChartTrendPoint[]> = {
  '7': ['จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.', 'อา.'].map((x, i) => ({ x, y: [1180, 1240, 1215, 1320, 1405, 1360, 1472][i]! })),
  '30': ['สัปดาห์ 1', 'สัปดาห์ 2', 'สัปดาห์ 3', 'สัปดาห์ 4'].map((x, i) => ({ x, y: [1090, 1210, 1305, 1472][i]! })),
  '90': ['ต.ค.', 'พ.ย.', 'ธ.ค.'].map((x, i) => ({ x, y: [980, 1215, 1472][i]! })),
};

const AREA_METRICS: ChartMetric[] = [
  { id: 'visits', label: 'การเข้าชม', values: [320, 410, 380, 520, 610, 580, 690, 740] },
  { id: 'signups', label: 'สมัครใหม่', values: [90, 130, 120, 180, 240, 210, 290, 330] },
];

const CLUSTERS: ChartCluster[] = [
  { id: 'new', label: 'ลูกค้าใหม่', points: scatter(11, 2.2, 14, 1.1, 5, 14) },
  { id: 'regular', label: 'ลูกค้าประจำ', points: scatter(23, 6.5, 42, 1.4, 8, 16) },
  { id: 'vip', label: 'ลูกค้า VIP', points: scatter(37, 11, 88, 1.5, 9, 10) },
];

@Component({
  selector: 'app-showcase-chart-blocks-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ChartRevenueBarComponent,
    ChartExpenseSplitComponent,
    ChartActivityBarComponent,
    ChartDualAxisComponent,
    ChartTrendLineComponent,
    ChartAreaGradientComponent,
    ChartScatterClusterComponent,
  ],
  template: `
    <div class="ui-stack cb-gallery">
      <p class="ui-lead">
        บล็อกกราฟใน <code>shared/ui/chart</code> วาดด้วย <code>app-sf-chart</code> ห่อด้วยการ์ดหัวข้อ ตัวเลขหลัก ตัวกรอง และคำอธิบายสีที่กดซ่อนชุดข้อมูลได้
        การวาดกราฟเข้าและการเคลื่อนไหวหยุดเองเมื่อผู้ใช้ลดการเคลื่อนไหว
      </p>

      @for (c of cases; track c.id) {
        <section class="cb-case" [attr.aria-labelledby]="'cb-' + c.id">
          <div class="cb-meta">
            <h3 class="cb-title" [id]="'cb-' + c.id">{{ c.title }}</h3>
            <p class="ui-header-sub">{{ c.description }}</p>
          </div>

          <div class="cb-demo">
            <!-- A block starts when it scrolls into view, so its count-up and rise are seen. -->
            @defer (on viewport) {
            @switch (c.id) {
              @case ('revenue') {
                <app-chart-revenue-bar
                  title="รายได้"
                  subtitle="ยอดขาย 1–6 ธ.ค. 2026"
                  [rows]="revenueRows"
                  currentLabel="สัปดาห์นี้"
                  previousLabel="สัปดาห์ก่อน"
                  deltaLabel="เทียบสัปดาห์ก่อน"
                  (action)="log(c.id, 'กดปุ่มเมนู')"
                />
              }
              @case ('expense') {
                <app-chart-expense-split
                  title="ค่าใช้จ่ายรายวัน"
                  subtitle="ข้อมูล 21–27 ธ.ค. 2026"
                  [days]="expenseDays"
                  [categories]="expenseCategories"
                  totalLabel="รวมที่แสดง"
                  unit="฿"
                  (action)="log(c.id, 'กดปุ่มเมนู')"
                />
              }
              @case ('activity') {
                <app-chart-activity-bar
                  title="ภาพรวมงาน"
                  subtitle="จำนวนงานตามสถานะ"
                  [categories]="activityCategories"
                  [filters]="activityFilters"
                  [rows]="activityRows"
                  (filterChange)="log(c.id, 'ช่วงเวลา › ' + $event)"
                  (action)="log(c.id, 'กดปุ่มเมนู')"
                />
              }
              @case ('dual') {
                <app-chart-dual-axis
                  title="รายได้กับอัตรากำไร"
                  subtitle="รายเดือน ม.ค.–ส.ค."
                  barLabel="รายได้ (พันบาท)"
                  lineLabel="อัตรากำไร"
                  [filters]="years"
                  [rows]="dualRows"
                  [lineMax]="40"
                  (filterChange)="log(c.id, 'ปี › ' + $event)"
                  (action)="log(c.id, 'กดปุ่มเมนู')"
                />
              }
              @case ('line') {
                <app-chart-trend-line
                  title="ผู้ใช้งานรายวัน"
                  subtitle="ผู้ใช้ที่เข้าสู่ระบบ"
                  seriesLabel="ผู้ใช้"
                  [periods]="periods"
                  [rows]="trendRows"
                  deltaLabel="ตลอดช่วงที่เลือก"
                  (periodChange)="log(c.id, 'ช่วง › ' + $event)"
                  (action)="log(c.id, 'กดปุ่มเมนู')"
                />
              }
              @case ('area') {
                <app-chart-area-gradient
                  title="การเข้าชมและสมัครใหม่"
                  subtitle="รายเดือน ม.ค.–ส.ค."
                  [labels]="months"
                  [metrics]="areaMetrics"
                  (action)="log(c.id, 'กดปุ่มเมนู')"
                />
              }
              @case ('scatter') {
                <app-chart-scatter-cluster
                  title="กลุ่มลูกค้า"
                  subtitle="ความถี่การซื้อเทียบยอดซื้อ"
                  [clusters]="clusters"
                  xTitle="จำนวนครั้งที่ซื้อต่อปี"
                  yTitle="ยอดซื้อ (พันบาท)"
                  (action)="log(c.id, 'กดปุ่มเมนู')"
                />
              }
            }
            } @placeholder {
              <div class="cb-hold"></div>
            }
          </div>

          <p class="cb-last" aria-live="polite">
            <span class="ui-eyebrow">เหตุการณ์ล่าสุด</span>
            {{ events()[c.id] || 'ยังไม่มี' }}
          </p>
          <details class="cb-code">
            <summary>วิธีใช้</summary>
            <pre><code>{{ c.snippet }}</code></pre>
          </details>
        </section>
      }
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .cb-gallery { --ui-gap: var(--space-6); }
    .cb-case { display: grid; gap: var(--space-2); min-width: 0; }
    .cb-meta { display: grid; gap: var(--space-0-5); }
    .cb-title { margin: 0; font-size: var(--text-lg); }
    .cb-demo { min-width: 0; }
    .cb-hold { min-height: 380px; }
    .cb-last { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-2); margin: 0; color: var(--muted); font-size: var(--text-sm); }
    .cb-code summary { cursor: pointer; color: var(--muted); font-size: var(--text-sm); }
    .cb-code pre {
      margin: var(--space-2) 0 0;
      padding: var(--space-3);
      overflow-x: auto;
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-md);
      background: color-mix(in oklab, var(--surface-glass) 88%, transparent);
      font-size: var(--text-sm);
    }
  `,
})
export class ShowcaseChartBlocksScreen {
  protected readonly cases = CASES;
  protected readonly revenueRows = REVENUE_ROWS;
  protected readonly expenseDays = EXPENSE_DAYS;
  protected readonly expenseCategories = EXPENSE_CATEGORIES;
  protected readonly activityCategories = ACTIVITY_CATEGORIES;
  protected readonly activityFilters = ACTIVITY_FILTERS;
  protected readonly activityRows = ACTIVITY_ROWS;
  protected readonly years = YEARS;
  protected readonly dualRows = DUAL_ROWS;
  protected readonly periods = PERIODS;
  protected readonly trendRows = TREND_ROWS;
  protected readonly months = MONTHS;
  protected readonly areaMetrics = AREA_METRICS;
  protected readonly clusters = CLUSTERS;

  protected readonly events = signal<Record<string, string>>({});

  protected log(caseId: string, text: string): void {
    this.events.update((current) => ({ ...current, [caseId]: text }));
  }
}

/** Repeatable pseudo-random cloud around a center, so the demo looks the same on every load. */
function scatter(seed: number, cx: number, cy: number, sx: number, sy: number, count: number): { x: number; y: number }[] {
  let state = seed;
  const next = () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647 - 0.5;
  };
  return Array.from({ length: count }, () => ({
    x: Math.round((cx + next() * 2 * sx) * 10) / 10,
    y: Math.round((cy + next() * 2 * sy) * 10) / 10,
  }));
}
