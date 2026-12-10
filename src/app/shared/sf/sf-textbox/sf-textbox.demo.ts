import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { sfCatalogOn, sfCatalogOptions } from '../sf-demo';
import { SfTextboxComponent, SfTextboxOptions } from './sf-textbox';

@Component({
  selector: 'app-sf-textbox-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfTextboxComponent],
  template: `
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
  `,
  styles: `
    .field { max-width: 360px; }
    .fine { margin: 8px 0 0; }
  `,
})
export class SfTextboxDemo {
  protected readonly options = sfCatalogOptions<SfTextboxOptions>();
  protected readonly icons = sfCatalogOn('icons', true);
  protected readonly value = signal('ร่างขอบเขต');
  protected readonly focused = signal(false);
}
