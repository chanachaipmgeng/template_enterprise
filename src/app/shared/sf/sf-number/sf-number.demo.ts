import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { sfCatalogOptions } from '../sf-demo';
import { SfNumberComponent, SfNumberOptions } from './sf-number';

@Component({
  selector: 'app-sf-number-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfNumberComponent],
  template: `
    <div class="field">
      <app-sf-number [value]="value()" [options]="options()" (valueChange)="value.set($event)" />
    </div>
    <p class="fine">ค่า: {{ value() }}</p>
  `,
  styles: `
    .field { max-width: 240px; }
    .fine { margin: 8px 0 0; }
  `,
})
export class SfNumberDemo {
  protected readonly options = sfCatalogOptions<SfNumberOptions>();
  protected readonly value = signal(1280);
}
