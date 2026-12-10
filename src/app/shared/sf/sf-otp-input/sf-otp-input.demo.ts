import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { sfCatalogOptions } from '../sf-demo';
import { SfOtpInputComponent, SfOtpInputOptions } from './sf-otp-input';

@Component({
  selector: 'app-sf-otp-input-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfOtpInputComponent],
  template: `
    <app-sf-otp-input
      [length]="6"
      type="number"
      separator="-"
      stylingMode="outlined"
      [options]="options()"
      (valueChange)="code.set($event)"
      (completed)="done.set($event)"
    />
    <p class="fine">{{ done() ? 'ครบ ' + done() : 'กำลังกรอก: ' + (code() || '—') }}</p>
  `,
  styles: `
    .fine { margin: 8px 0 0; }
  `,
})
export class SfOtpInputDemo {
  protected readonly options = sfCatalogOptions<SfOtpInputOptions>();
  protected readonly code = signal('');
  protected readonly done = signal('');
}
