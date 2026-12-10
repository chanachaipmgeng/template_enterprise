import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { sfCatalogOptions, sfCatalogPick } from '../sf-demo';
import { SfInputMaskComponent, SfInputMaskOptions, SfInputMaskPreset } from './sf-input-mask';

@Component({
  selector: 'app-sf-input-mask-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfInputMaskComponent],
  template: `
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
  `,
  styles: `
    .field { max-width: 280px; }
    .fine { margin: 8px 0 0; }
  `,
})
export class SfInputMaskDemo {
  protected readonly options = sfCatalogOptions<SfInputMaskOptions>();
  private readonly presetPick = sfCatalogPick('preset', 'thaiPhone');
  protected readonly preset = () => this.presetPick() as SfInputMaskPreset;
  protected readonly raw = signal('');
  protected readonly masked = signal('');
}
