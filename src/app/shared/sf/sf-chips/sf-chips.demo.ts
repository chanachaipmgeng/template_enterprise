import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { SfChipsComponent, type SfChip, type SfChipsOptions } from './sf-chips';

const INITIAL: readonly SfChip[] = [
  { value: 'draft', text: 'ร่าง', avatarText: 'ร' },
  { value: 'open', text: 'เปิด', avatarText: 'ป' },
  { value: 'done', text: 'เสร็จ', leadingIconCss: 'e-icons e-check' },
  { value: 'hold', text: 'พัก', avatarIconCss: 'e-icons e-clock' },
];

@Component({
  selector: 'app-catalog-chips-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfChipsComponent],
  template: `
    <app-sf-chips
      [chips]="chips()"
      [value]="value()"
      selection="Single"
      [deletable]="true"
      [options]="options()"
      (valueChange)="value.set($event)"
      (chipsChange)="chips.set($event)"
    />
    <p class="fine">ค่า: {{ value().join(', ') || '—' }}</p>
  `,
  styles: `
    .fine { margin: 8px 0 0; color: var(--muted); font-size: 13px; }
  `,
})
export class ChipsCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly options = computed(() => this.ctx.options() as SfChipsOptions);
  protected readonly chips = signal<SfChip[]>(INITIAL.map((chip) => ({ ...chip })));
  protected readonly value = signal<readonly string[]>(['open']);
}
