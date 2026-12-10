import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { sfCatalogOptions } from '../sf-demo';
import { SfSwitchComponent, SfSwitchOptions } from './sf-switch';

@Component({
  selector: 'app-sf-switch-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfSwitchComponent],
  template: `
    <app-sf-switch
      [checked]="on()"
      onLabel="เปิด"
      offLabel="ปิด"
      [options]="options()"
      (checkedChange)="on.set($event)"
    />
    <p class="fine">สถานะ: {{ on() ? 'เปิด' : 'ปิด' }}</p>
  `,
  styles: `
    :host { display: flex; flex-direction: column; align-items: flex-start; gap: 8px; }
    .fine { margin: 0; }
  `,
})
export class SfSwitchDemo {
  protected readonly options = sfCatalogOptions<SfSwitchOptions>();
  protected readonly on = signal(true);
}
