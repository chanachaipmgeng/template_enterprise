import { ChangeDetectionStrategy, Component, computed, inject, signal, viewChild } from '@angular/core';
import { type BarcodeType } from '@syncfusion/ej2-angular-barcode-generator';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { catalogOn, catalogOneOf, type SfCatalogToggleSource } from '../sf-catalog-demo';
import { SfBarcodeComponent, type SfBarcodeKind } from './sf-barcode';

const KINDS = ['barcode', 'qrcode', 'datamatrix'] as const satisfies readonly SfBarcodeKind[];
const TYPES = ['Code128', 'Code39', 'Ean8', 'Ean13', 'UpcA', 'Codabar'] as const satisfies readonly BarcodeType[];

@Component({
  selector: 'app-sf-barcode-catalog-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfBarcodeComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants layout="row">
      <app-catalog-variant label="ตามตัวเลือก">
        <app-sf-barcode
          [kind]="kind()"
          [value]="value()"
          [type]="type()"
          [showText]="showText()"
          width="220px"
          height="120px"
          motion="none"
        />
        <div class="row">
          <button type="button" class="e-btn e-small e-outline" (click)="exportCode()">ส่งออก base64</button>
        </div>
        <p class="fine">{{ note() }}</p>
      </app-catalog-variant>
      <app-catalog-variant label="คิวอาร์โค้ด">
        <app-sf-barcode
          kind="qrcode"
          value="https://example.test/catalog"
          [showText]="false"
          width="140px"
          height="140px"
          motion="none"
        />
      </app-catalog-variant>
      <app-catalog-variant label="ดาต้าเมทริกซ์">
        <app-sf-barcode
          kind="datamatrix"
          value="CATALOG-2569"
          [showText]="false"
          width="140px"
          height="140px"
          motion="none"
        />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    .row { display: flex; gap: var(--space-2); margin-top: var(--space-2-5); }
    .fine { margin: var(--space-2) 0 0; color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class SfBarcodeCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext, { optional: true }) as SfCatalogToggleSource | null;
  private readonly code = viewChild(SfBarcodeComponent);
  protected readonly note = signal('ยังไม่ได้ส่งออก');
  protected readonly kind = computed(() => catalogOneOf(this.ctx, 'kind', KINDS, 'barcode'));
  protected readonly type = computed(() => catalogOneOf(this.ctx, 'type', TYPES, 'Code128'));
  protected readonly showText = computed(() => catalogOn(this.ctx, 'showText', true));
  protected readonly value = computed(() =>
    this.kind() === 'barcode' ? '123456789012' : 'https://example.test/catalog',
  );

  protected async exportCode(): Promise<void> {
    const data = await this.code()?.exportBase64();
    this.note.set(data ? `${data.length} อักขระ` : 'ว่าง');
  }
}
