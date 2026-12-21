import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { sfCatalogOn, sfCatalogOptions } from '../sf-demo';
import { SfTextboxComponent, SfTextboxOptions } from './sf-textbox';

@Component({
  selector: 'app-sf-textbox-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfTextboxComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="ปกติ">
        <div class="field">
          <app-sf-textbox
            [value]="value()"
            placeholder="พิมพ์ชื่อรายการ"
            [maxLength]="80"
            [prependIcon]="icons() ? 'e-user' : ''"
            [options]="options()"
            (valueChange)="value.set($event)"
            (focus)="focused.set(true)"
            (blur)="focused.set(false)"
          />
        </div>
        <p class="fine">ค่า: {{ value() || 'ว่าง' }} · โฟกัส: {{ focused() ? 'ใช่' : 'ไม่' }}</p>
      </app-catalog-variant>
      <app-catalog-variant label="ป้ายลอย · ล้างค่า">
        <div class="field">
          <app-sf-textbox
            [value]="floated()"
            placeholder="ชื่อแสดง"
            floatLabelType="Auto"
            [showClearButton]="true"
            (valueChange)="floated.set($event)"
          />
        </div>
      </app-catalog-variant>
      <app-catalog-variant label="อ่านอย่างเดียว · ปิดใช้">
        <div class="row">
          <div class="field">
            <app-sf-textbox value="อ่านอย่างเดียว" [readonly]="true" placeholder="อ่านอย่างเดียว" />
          </div>
          <div class="field">
            <app-sf-textbox value="ปิดใช้" [disabled]="true" placeholder="ปิดใช้" />
          </div>
        </div>
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    .field { max-width: 360px; }
    .row { display: flex; flex-wrap: wrap; gap: var(--space-3); }
    .row .field { flex: 1 1 200px; }
    .fine { margin: var(--space-2) 0 0; color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class SfTextboxDemo {
  protected readonly options = sfCatalogOptions<SfTextboxOptions>();
  protected readonly icons = sfCatalogOn('icons', true);
  protected readonly value = signal('ร่างขอบเขต');
  protected readonly floated = signal('มาลา ศรีสุข');
  protected readonly focused = signal(false);
}
