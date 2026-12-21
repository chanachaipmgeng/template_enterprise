import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { SfTimelineComponent, type SfTimelineOptions } from './sf-timeline';

const ORIENTATIONS = ['Vertical', 'Horizontal'] as const;
const ALIGNS = ['Before', 'After', 'Alternate', 'AlternateReverse'] as const;

const ITEMS = [
  { content: 'รับเรื่อง', oppositeContent: '09:00', dotCss: 'e-icons e-check' },
  { content: 'ตรวจเอกสาร', oppositeContent: '10:30', dotCss: 'e-icons e-file' },
  { content: 'ส่งต่อ', oppositeContent: '13:15', dotCss: 'e-icons e-export' },
  { content: 'ปิดงาน', oppositeContent: '16:40', dotCss: 'e-icons e-check', disabled: true },
];

@Component({
  selector: 'app-catalog-timeline-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfTimelineComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="แนวตั้ง">
        <app-sf-timeline
          [items]="items"
          [orientation]="orientation()"
          [align]="align()"
          [reverse]="reverse()"
          [contentTemplate]="contentTpl"
          [oppositeTemplate]="oppositeTpl"
          [dotTemplate]="dotTpl"
          [options]="options()"
          motion="none"
        />
      </app-catalog-variant>
      <app-catalog-variant label="แนวนอน">
        <app-sf-timeline
          [items]="items"
          orientation="Horizontal"
          align="After"
          [contentTemplate]="contentTpl"
          [oppositeTemplate]="oppositeTpl"
          [dotTemplate]="dotTpl"
          motion="none"
        />
      </app-catalog-variant>
      <app-catalog-variant label="สลับข้าง">
        <app-sf-timeline
          [items]="items"
          orientation="Vertical"
          align="Alternate"
          [contentTemplate]="contentTpl"
          [oppositeTemplate]="oppositeTpl"
          [dotTemplate]="dotTpl"
          motion="none"
        />
      </app-catalog-variant>
    </app-catalog-variants>
    <ng-template #contentTpl let-item>
      <strong>{{ item.content }}</strong>
    </ng-template>
    <ng-template #oppositeTpl let-item>
      <span>{{ item.oppositeContent }}</span>
    </ng-template>
    <ng-template #dotTpl let-item let-index="index">
      <span class="dot" [class]="item.dotCss">{{ index + 1 }}</span>
    </ng-template>
  `,
  styles: `
    .dot { font-size: var(--text-xs); }
  `,
})
export class TimelineCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly items = ITEMS;
  protected readonly options = computed(() => this.ctx.options() as SfTimelineOptions);
  protected readonly orientation = computed(() => oneOf(this.ctx.pick('orientation'), ORIENTATIONS, 'Vertical'));
  protected readonly align = computed(() => oneOf(this.ctx.pick('align'), ALIGNS, 'After'));
  protected readonly reverse = computed(() => this.ctx.on('reverse'));
}

function oneOf<T extends string>(value: string | number | boolean, allowed: readonly T[], fallback: T): T {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value) ? (value as T) : fallback;
}
