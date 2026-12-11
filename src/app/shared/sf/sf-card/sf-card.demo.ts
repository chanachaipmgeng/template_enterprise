import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { SfCardComponent, type SfCardOptions } from './sf-card';

const COVER =
  'data:image/svg+xml;charset=UTF-8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="320"><rect width="640" height="320" fill="#3154cc"/><text x="320" y="172" text-anchor="middle" fill="#fff" font-size="42" font-family="sans-serif">\u0e23\u0e32\u0e22\u0e07\u0e32\u0e19</text></svg>',
  );

@Component({
  selector: 'app-catalog-card-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfCardComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="รายงาน">
        <app-sf-card
          title="รายงานสัปดาห์"
          subtitle="สามแผนก"
          [horizontal]="horizontal()"
          [options]="options()"
          motion="none"
        >
          <p>สรุปตัวเลขที่รอตรวจ ส่งต่อได้เมื่อหัวหน้าแผนกยืนยัน</p>
          <button actions type="button" class="e-btn e-primary">เปิดรายงาน</button>
        </app-sf-card>
      </app-catalog-variant>
      <app-catalog-variant label="ทีมออกแบบ">
        <app-sf-card title="ทีมออกแบบ" subtitle="4 คน" [horizontal]="true" [image]="cover" imageAlt="ภาพปก" motion="none">
          <p>ภาพและคำอธิบายอยู่ข้างกัน</p>
          <button actions type="button" class="e-btn">ดูทีม</button>
        </app-sf-card>
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    p { margin: 0; }
  `,
})
export class CardCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly cover = COVER;
  protected readonly options = computed(() => this.ctx.options() as SfCardOptions);
  protected readonly horizontal = computed(() => this.ctx.on('horizontal'));
}
