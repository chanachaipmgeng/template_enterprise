import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import {
  SfButtonGroupComponent,
  type SfButtonGroupItem,
  type SfButtonGroupOptions,
  type SfButtonGroupValue,
} from './sf-button-group';

const ITEMS: readonly SfButtonGroupItem[] = [
  { value: 'day', text: 'วัน', iconCss: 'e-icons e-clock' },
  { value: 'week', text: 'สัปดาห์', iconCss: 'e-icons e-description' },
  { value: 'month', text: 'เดือน', iconCss: 'e-icons e-menu' },
];

@Component({
  selector: 'app-catalog-button-group-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfButtonGroupComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="หลัก">
        <app-sf-button-group
          [items]="items"
          [value]="value()"
          [options]="options()"
          (valueChange)="value.set($event)"
        />
        <p class="fine">ค่าที่เลือก: {{ label() }}</p>
      </app-catalog-variant>
      <app-catalog-variant label="เลือกหลายค่า">
        <app-sf-button-group
          [items]="items"
          [value]="many()"
          mode="multiple"
          (valueChange)="many.set($event)"
        />
        <p class="fine">ค่าที่เลือก: {{ manyLabel() }}</p>
      </app-catalog-variant>
      <app-catalog-variant label="แนวตั้ง">
        <app-sf-button-group
          [items]="items"
          [value]="vertical()"
          orientation="vertical"
          (valueChange)="vertical.set($event)"
        />
      </app-catalog-variant>
      <app-catalog-variant label="ไอคอนอย่างเดียว">
        <app-sf-button-group
          [items]="items"
          [value]="icons()"
          [iconOnly]="true"
          (valueChange)="icons.set($event)"
        />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    .fine { margin: var(--space-2) 0 0; color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class ButtonGroupCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly items = ITEMS;
  protected readonly options = computed(() => this.ctx.options() as SfButtonGroupOptions);
  protected readonly value = signal<SfButtonGroupValue>('week');
  protected readonly many = signal<SfButtonGroupValue>(['day', 'month']);
  protected readonly vertical = signal<SfButtonGroupValue>('day');
  protected readonly icons = signal<SfButtonGroupValue>('week');
  protected readonly label = computed(() => formatGroupValue(this.value()));
  protected readonly manyLabel = computed(() => formatGroupValue(this.many()));
}

function formatGroupValue(current: SfButtonGroupValue): string {
  if (typeof current === 'string') return current || '—';
  if (current == null) return '—';
  return current.join(', ') || '—';
}
