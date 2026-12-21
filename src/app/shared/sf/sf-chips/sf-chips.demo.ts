import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { SfChipsComponent, type SfChip, type SfChipsOptions } from './sf-chips';

const INITIAL: readonly SfChip[] = [
  { value: 'draft', text: 'ร่าง', avatarText: 'ร' },
  { value: 'open', text: 'เปิด', avatarText: 'ป' },
  { value: 'done', text: 'เสร็จ', leadingIconCss: 'e-icons e-check' },
  { value: 'hold', text: 'พัก', avatarIconCss: 'e-icons e-clock' },
];

function copyChips(): SfChip[] {
  return INITIAL.map((chip) => ({ ...chip }));
}

@Component({
  selector: 'app-catalog-chips-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfChipsComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="หลัก">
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
      </app-catalog-variant>
      <app-catalog-variant label="เลือกหลายค่า">
        <app-sf-chips
          [chips]="manyChips()"
          [value]="many()"
          selection="Multiple"
          [deletable]="true"
          (valueChange)="many.set($event)"
          (chipsChange)="manyChips.set($event)"
        />
        <p class="fine">ค่า: {{ many().join(', ') || '—' }}</p>
      </app-catalog-variant>
      <app-catalog-variant label="แสดงอย่างเดียว">
        <app-sf-chips [chips]="staticChips" selection="None" [deletable]="false" />
      </app-catalog-variant>
      <app-catalog-variant label="ปิดใช้">
        <app-sf-chips [chips]="staticChips" [value]="frozen()" selection="Single" [options]="off" />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    .fine { margin: var(--space-2) 0 0; color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class ChipsCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly options = computed(() => this.ctx.options() as SfChipsOptions);
  protected readonly off: SfChipsOptions = { enabled: false };
  protected readonly staticChips = copyChips();
  protected readonly chips = signal<SfChip[]>(copyChips());
  protected readonly value = signal<readonly string[]>(['open']);
  protected readonly manyChips = signal<SfChip[]>(copyChips());
  protected readonly many = signal<readonly string[]>(['draft', 'done']);
  protected readonly frozen = signal<readonly string[]>(['open']);
}
