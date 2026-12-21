import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { SfSplitterComponent, type SfSplitterOptions, type SfSplitterPane } from './sf-splitter';

const ORIENTATIONS = ['Horizontal', 'Vertical'] as const;

const PANES: SfSplitterPane[] = [
  { size: '28%', min: '120px', collapsible: true, content: 'แผงแรก พับได้' },
  { min: '140px', content: 'ลากเส้นแบ่งเพื่อปรับขนาด' },
  { size: '34%', min: '140px', collapsible: true, content: 'แผงที่ซ้อนตัวแบ่งแนวตั้ง' },
];

const VERTICAL: SfSplitterPane[] = [
  { size: '34%', min: '72px', collapsible: true, content: 'ส่วนบน พับได้' },
  { min: '72px', content: 'ลากเส้นแบ่งขึ้นลง' },
];

const TITLES = ['รายการ', 'รายละเอียด', 'ซ้อน'];

@Component({
  selector: 'app-catalog-splitter-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfSplitterComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="แนวนอน">
        <app-sf-splitter
          height="280px"
          [orientation]="orientation()"
          [panes]="panes"
          [paneTemplate]="paneTpl"
          [options]="options()"
          motion="none"
          (resizeStop)="note.set('ปรับขนาดแผงแล้ว')"
        />
        <p class="fine">{{ note() }}</p>
      </app-catalog-variant>
      <app-catalog-variant label="แนวตั้ง">
        <app-sf-splitter height="280px" orientation="Vertical" [panes]="vertical" [paneTemplate]="verticalTpl" motion="none" />
      </app-catalog-variant>
    </app-catalog-variants>
    <ng-template #paneTpl let-pane let-index="index">
      @if (index === 2) {
        <app-sf-splitter height="100%" orientation="Vertical" motion="none">
          <div master>ส่วนบน</div>
          <div detail>ส่วนล่าง</div>
        </app-sf-splitter>
      } @else {
        <strong>{{ titles[index] }}</strong>
        <p>{{ pane.content }}</p>
      }
    </ng-template>
    <ng-template #verticalTpl let-pane let-index="index">
      <strong>{{ index === 0 ? 'บน' : 'ล่าง' }}</strong>
      <p>{{ pane.content }}</p>
    </ng-template>
  `,
  styles: `
    p { margin: var(--space-2) 0 0; }
    .fine { margin: var(--space-2) 0 0; color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class SplitterCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly panes = PANES;
  protected readonly vertical = VERTICAL;
  protected readonly titles = TITLES;
  protected readonly note = signal('ลากเส้นแบ่งเพื่อปรับขนาด');
  protected readonly options = computed(() => this.ctx.options() as SfSplitterOptions);
  protected readonly orientation = computed(() => oneOf(this.ctx.pick('orientation'), ORIENTATIONS, 'Horizontal'));
}

function oneOf<T extends string>(value: string | number | boolean, allowed: readonly T[], fallback: T): T {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value) ? (value as T) : fallback;
}
