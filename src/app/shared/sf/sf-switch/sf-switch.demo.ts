import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { sfCatalogOptions } from '../sf-demo';
import { SfSwitchComponent, SfSwitchOptions } from './sf-switch';

@Component({
  selector: 'app-sf-switch-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfSwitchComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants layout="row">
      <app-catalog-variant label="กลาง">
        <app-sf-switch
          [checked]="on()"
          onLabel="เปิด"
          offLabel="ปิด"
          size="medium"
          [options]="options()"
          (checkedChange)="on.set($event)"
        />
        <p class="fine">{{ on() ? 'เปิด' : 'ปิด' }}</p>
      </app-catalog-variant>
      <app-catalog-variant label="เล็ก">
        <app-sf-switch [checked]="small()" size="small" onLabel="ใช่" offLabel="ไม่" (checkedChange)="small.set($event)" />
      </app-catalog-variant>
      <app-catalog-variant label="ใหญ่">
        <app-sf-switch [checked]="large()" size="large" onLabel="เปิด" offLabel="ปิด" (checkedChange)="large.set($event)" />
      </app-catalog-variant>
      <app-catalog-variant label="ปิดใช้">
        <app-sf-switch [checked]="true" [disabled]="true" onLabel="เปิด" offLabel="ปิด" />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    .fine { margin: var(--space-2) 0 0; color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class SfSwitchDemo {
  protected readonly options = sfCatalogOptions<SfSwitchOptions>();
  protected readonly on = signal(true);
  protected readonly small = signal(false);
  protected readonly large = signal(true);
}
