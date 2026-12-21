import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { sfCatalogOptions, sfCatalogPick } from '../sf-demo';
import { SfInputMaskComponent, SfInputMaskOptions, SfInputMaskPreset } from './sf-input-mask';

@Component({
  selector: 'app-sf-input-mask-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfInputMaskComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="ปกติ">
        <div class="field">
          <app-sf-input-mask
            [preset]="preset()"
            [value]="raw()"
            placeholder="กรอกตามรูปแบบ"
            [options]="options()"
            (valueChange)="raw.set($event)"
            (maskedChange)="masked.set($event)"
          />
        </div>
        <p class="fine">ค่าดิบ: {{ raw() || 'ว่าง' }} · ค่าที่จัดรูป: {{ masked() || 'ว่าง' }}</p>
      </app-catalog-variant>
      <app-catalog-variant label="บัตรประชาชน">
        <div class="field field-wide">
          <app-sf-input-mask
            preset="thaiId"
            [value]="idRaw()"
            placeholder="เลขประจำตัว"
            (valueChange)="idRaw.set($event)"
          />
        </div>
      </app-catalog-variant>
      <app-catalog-variant label="รหัสไปรษณีย์ · ป้ายลอย">
        <div class="field">
          <app-sf-input-mask
            mask="00000"
            [value]="postal()"
            placeholder="รหัสไปรษณีย์"
            floatLabelType="Auto"
            (valueChange)="postal.set($event)"
          />
        </div>
      </app-catalog-variant>
      <app-catalog-variant label="ปิดใช้">
        <div class="field">
          <app-sf-input-mask preset="thaiPhone" value="0812345678" placeholder="โทรศัพท์" [disabled]="true" />
        </div>
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    .field { max-width: 280px; }
    .field-wide { max-width: 360px; }
    .fine { margin: var(--space-2) 0 0; color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class SfInputMaskDemo {
  protected readonly options = sfCatalogOptions<SfInputMaskOptions>();
  private readonly presetPick = sfCatalogPick('preset', 'thaiPhone');
  protected readonly preset = () => this.presetPick() as SfInputMaskPreset;
  protected readonly raw = signal('');
  protected readonly masked = signal('');
  protected readonly idRaw = signal('1234567890123');
  protected readonly postal = signal('10110');
}
