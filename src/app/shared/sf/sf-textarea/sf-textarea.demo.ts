import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { sfCatalogOptions } from '../sf-demo';
import { SfTextAreaComponent, SfTextAreaOptions } from './sf-textarea';

@Component({
  selector: 'app-sf-textarea-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfTextAreaComponent],
  template: `
    <div class="field">
      <app-sf-textarea
        [value]="value()"
        [rows]="4"
        [maxLength]="160"
        placeholder="บันทึกย่อ"
        [options]="options()"
        (valueChange)="value.set($event)"
      />
    </div>
  `,
  styles: `
    .field { max-width: 480px; }
  `,
})
export class SfTextAreaDemo {
  protected readonly options = sfCatalogOptions<SfTextAreaOptions>();
  protected readonly value = signal('ร่างบันทึกสำหรับตรวจทานขอบเขตงาน');
}
