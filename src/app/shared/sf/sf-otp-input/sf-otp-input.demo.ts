import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { sfCatalogOptions } from '../sf-demo';
import { SfOtpInputComponent, SfOtpInputOptions } from './sf-otp-input';

@Component({
  selector: 'app-sf-otp-input-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfOtpInputComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="หลัก">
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
      </app-catalog-variant>
      <app-catalog-variant label="ขีดล่าง · ข้อความ">
        <app-sf-otp-input
          [length]="4"
          type="text"
          stylingMode="underlined"
          [value]="letters()"
          (valueChange)="letters.set($event)"
        />
      </app-catalog-variant>
      <app-catalog-variant label="เติมสี · รหัสผ่าน">
        <app-sf-otp-input [length]="6" type="password" stylingMode="filled" separator=" " value="123456" />
      </app-catalog-variant>
      <app-catalog-variant label="ปิดใช้">
        <app-sf-otp-input [length]="6" type="number" stylingMode="outlined" value="654321" [disabled]="true" />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    .fine { margin: var(--space-2) 0 0; color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class SfOtpInputDemo {
  protected readonly options = sfCatalogOptions<SfOtpInputOptions>();
  protected readonly code = signal('');
  protected readonly done = signal('');
  protected readonly letters = signal('AB');
}
