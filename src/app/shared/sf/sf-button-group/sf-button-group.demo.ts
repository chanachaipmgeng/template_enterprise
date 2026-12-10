import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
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
  imports: [SfButtonGroupComponent],
  template: `
    <app-sf-button-group
      [items]="items"
      [value]="value()"
      [options]="options()"
      (valueChange)="value.set($event)"
    />
    <p class="fine">ค่าที่เลือก: {{ label() }}</p>
  `,
  styles: `
    .fine { margin: 8px 0 0; color: var(--muted); font-size: 13px; }
  `,
})
export class ButtonGroupCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly items = ITEMS;
  protected readonly options = computed(() => this.ctx.options() as SfButtonGroupOptions);
  protected readonly value = signal<SfButtonGroupValue>('week');
  protected readonly label = computed(() => {
    const current = this.value();
    if (Array.isArray(current)) return current.join(', ') || '—';
    return current || '—';
  });
}
