import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { SfTextboxComponent } from '../../../shared/sf/sf-textbox/sf-textbox';

@Component({
  selector: 'app-catalog-textbox-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfTextboxComponent],
  template: `
    <div class="field">
      <app-sf-textbox [value]="value()" placeholder="พิมพ์ชื่อรายการ" (valueChange)="value.set($event)" />
    </div>
    <p class="fine">ค่า: {{ value() || 'ว่าง' }}</p>
  `,
  styles: `
    .field { max-width: 320px; }
    .fine { margin: var(--space-2) 0 0; }
  `,
})
export class TextboxCatalogDemo {
  protected readonly value = signal('ร่างขอบเขต');
}
