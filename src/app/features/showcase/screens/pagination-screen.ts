import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { PaginationComponent } from '../../../shared/ui';

interface PageCase {
  id: string;
  title: string;
  description: string;
  snippet: string;
}

const CASES: readonly PageCase[] = [
  {
    id: 'rounded',
    title: 'การแบ่งหน้าแบบเลือกหน้าด้วยวงกลม',
    description:
      'ปุ่มก่อนหน้า/ถัดไป เลขหน้ามีวงกลมเลื่อนตามหน้าที่เลือก จุดไข่ปลากดข้ามหน้าได้ เลือกจำนวนรายการต่อหน้า และสรุปหน้ากับจำนวนรายการ ใช้ลูกศรซ้ายขวาเลื่อนโฟกัสระหว่างเลขหน้า',
    snippet: `<app-pagination [total]="830" [(page)]="page" [(pageSize)]="size" />`,
  },
  {
    id: 'square',
    title: 'แบบสี่เหลี่ยมมน เมื่อมีไม่กี่หน้า',
    description: 'โครงเดียวกัน แต่เลือกหน้าด้วยสี่เหลี่ยมมน เมื่อมีหน้าไม่เกิน 8 หน้าจะแสดงครบโดยไม่มีจุดไข่ปลา',
    snippet: `<app-pagination shape="square" [total]="64" [pageSizes]="[10, 20]" [(page)]="page" [(pageSize)]="size" />`,
  },
];

const PREVIEW_ROWS = 5;

@Component({
  selector: 'app-showcase-pagination-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PaginationComponent],
  template: `
    <div class="ui-stack pn-gallery">
      <p class="ui-lead">
        การแบ่งหน้า <code>shared/ui/pagination</code> ผูกค่า <code>page</code> และ <code>pageSize</code> สองทาง
        ส่วนรายการจริงให้ฝั่งหน้าจอตัดตามช่วงที่แสดง
      </p>

      @for (c of cases; track c.id) {
        <section class="pn-case" [attr.aria-labelledby]="'pn-' + c.id">
          <div class="pn-meta">
            <h3 class="pn-title" [id]="'pn-' + c.id">{{ c.title }}</h3>
            <p class="ui-header-sub">{{ c.description }}</p>
          </div>

          <div class="pn-demo ui-glass-card">
            @if (c.id === 'rounded') {
              <app-pagination
                [total]="roundedTotal"
                [(page)]="roundedPage"
                [(pageSize)]="roundedSize"
                (pageChange)="log(c.id, 'หน้า › ' + $event)"
                (pageSizeChange)="log(c.id, 'ต่อหน้า › ' + $event)"
              />
              <ul class="pn-rows" [attr.aria-label]="'รายการหน้า ' + roundedPage()">
                @for (row of roundedRows(); track row) {
                  <li>{{ row }}</li>
                }
              </ul>
              <p class="pn-range fine">{{ roundedRange() }}</p>
            } @else {
              <app-pagination
                shape="square"
                [total]="squareTotal"
                [pageSizes]="squareSizes"
                [(page)]="squarePage"
                [(pageSize)]="squareSize"
                (pageChange)="log(c.id, 'หน้า › ' + $event)"
                (pageSizeChange)="log(c.id, 'ต่อหน้า › ' + $event)"
              />
            }
          </div>

          <p class="pn-last" aria-live="polite">
            <span class="ui-eyebrow">เหตุการณ์ล่าสุด</span>
            {{ events()[c.id] || 'ยังไม่มี' }}
          </p>
          <details class="pn-code">
            <summary>วิธีใช้</summary>
            <pre><code>{{ c.snippet }}</code></pre>
          </details>
        </section>
      }
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .pn-gallery { --ui-gap: var(--space-6); }
    .pn-case { display: grid; gap: var(--space-2); min-width: 0; }
    .pn-meta { display: grid; gap: var(--space-0-5); }
    .pn-title { margin: 0; font-size: var(--text-lg); }
    .pn-demo { display: grid; gap: var(--space-4); padding: var(--space-4); min-width: 0; }
    .pn-rows {
      display: grid;
      gap: var(--space-1);
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .pn-rows li {
      padding: var(--space-2) var(--space-3);
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-sm);
      background: color-mix(in oklab, var(--surface-glass) 88%, transparent);
      font-size: var(--text-md);
    }
    .pn-range { margin: 0; }
    .pn-last { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-2); margin: 0; color: var(--muted); font-size: var(--text-sm); }
    .pn-code summary { cursor: pointer; color: var(--muted); font-size: var(--text-sm); }
    .pn-code pre {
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
export class ShowcasePaginationScreen {
  protected readonly cases = CASES;

  protected readonly roundedTotal = 830;
  protected readonly roundedPage = signal(1);
  protected readonly roundedSize = signal(20);

  protected readonly squareTotal = 64;
  protected readonly squareSizes = [10, 20];
  protected readonly squarePage = signal(1);
  protected readonly squareSize = signal(10);

  protected readonly events = signal<Record<string, string>>({});

  protected readonly roundedRows = computed(() => {
    const first = (this.roundedPage() - 1) * this.roundedSize();
    const last = Math.min(this.roundedTotal, first + this.roundedSize());
    const count = Math.max(0, Math.min(PREVIEW_ROWS, last - first));
    return Array.from({ length: count }, (_, i) => `คำขอเลขที่ ${String(first + i + 1).padStart(4, '0')}`);
  });

  protected readonly roundedRange = computed(() => {
    const first = (this.roundedPage() - 1) * this.roundedSize() + 1;
    const last = Math.min(this.roundedTotal, first + this.roundedSize() - 1);
    return `แสดงรายการที่ ${first}-${last} จาก ${this.roundedTotal} (โชว์ ${PREVIEW_ROWS} รายการแรกของหน้า)`;
  });

  protected log(caseId: string, text: string): void {
    this.events.update((current) => ({ ...current, [caseId]: text }));
  }
}
