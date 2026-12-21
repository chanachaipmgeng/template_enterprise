import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { type IChangedEventArgs, type PeriodsModel } from '@syncfusion/ej2-angular-charts';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { catalogOneOf, type SfCatalogToggleSource } from '../sf-catalog-demo';
import { SfRangeSelectorComponent, type SfRangeSeriesType, type SfRangeValueType } from './sf-range-selector';

const SERIES_TYPES = ['Line', 'Area', 'StepLine'] as const satisfies readonly SfRangeSeriesType[];
const VALUE_TYPES = ['Double', 'DateTime', 'Logarithmic', 'DateTimeCategory'] as const satisfies readonly SfRangeValueType[];

const PERIODS: PeriodsModel[] = [
  { intervalType: 'Months', interval: 1, text: '1ด' },
  { intervalType: 'Months', interval: 3, text: '3ด', selected: true },
  { text: 'ทั้งหมด' },
];

const ROWS = dailyValues(90);

@Component({
  selector: 'app-sf-range-selector-catalog-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfRangeSelectorComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="ตามตัวเลือก">
        <app-sf-range-selector
          [data]="rows"
          xName="x"
          yName="y"
          [valueType]="valueType()"
          [seriesType]="seriesType()"
          [periods]="periods"
          height="150px"
          motion="none"
          (changed)="onChanged($event)"
        />
        <p class="fine">{{ span() }}</p>
      </app-catalog-variant>
      <app-catalog-variant label="เส้น">
        <app-sf-range-selector
          [data]="rows"
          xName="x"
          yName="y"
          valueType="DateTime"
          seriesType="Line"
          height="120px"
          motion="none"
        />
      </app-catalog-variant>
      <app-catalog-variant label="ขั้นบันได">
        <app-sf-range-selector
          [data]="rows"
          xName="x"
          yName="y"
          valueType="DateTime"
          seriesType="StepLine"
          height="120px"
          motion="none"
        />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `.fine { margin: var(--space-2) 0 0; color: var(--muted); font-size: var(--text-sm); }`,
})
export class SfRangeSelectorCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext, { optional: true }) as SfCatalogToggleSource | null;
  protected readonly rows = ROWS;
  protected readonly periods = PERIODS;
  protected readonly span = signal('ยังไม่ได้เลือกช่วง');
  protected readonly seriesType = computed(() => catalogOneOf(this.ctx, 'seriesType', SERIES_TYPES, 'Area'));
  protected readonly valueType = computed(() => catalogOneOf(this.ctx, 'valueType', VALUE_TYPES, 'DateTime'));

  protected onChanged(event: IChangedEventArgs): void {
    this.span.set(`${formatBound(event.start)} – ${formatBound(event.end)}`);
  }
}

function dailyValues(count: number): object[] {
  const start = new Date(2026, 0, 2);
  return Array.from({ length: count }, (_, index) => {
    const x = new Date(start);
    x.setDate(start.getDate() + index);
    return { x, y: 40 + (index % 7) * 3 + Math.round(index / 9) };
  });
}

function formatBound(value: unknown): string {
  if (value instanceof Date) return value.toLocaleDateString('th-TH');
  return value == null ? '' : String(value);
}
