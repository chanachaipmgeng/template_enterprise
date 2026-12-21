import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { sfCatalogOptions } from '../sf-demo';
import { SfSignatureComponent, SfSignatureOptions } from './sf-signature';

@Component({
  selector: 'app-sf-signature-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfSignatureComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="หลัก">
        <app-sf-signature #pad [options]="options()" (exported)="image.set($event)" />
        <div class="actions">
          <button type="button" class="e-btn e-small e-outline" (click)="pad.undo()">ย้อน</button>
          <button type="button" class="e-btn e-small e-outline" (click)="pad.redo()">ทำซ้ำ</button>
          <button type="button" class="e-btn e-small e-outline" (click)="pad.clear()">ล้าง</button>
          <button type="button" class="e-btn e-small e-outline" (click)="pad.exportImage('Png')">ส่งออก PNG</button>
        </div>
        <p class="fine">{{ image() ? 'ได้ภาพ base64 แล้ว' : 'เซ็นในกรอบ แล้วส่งออกเป็น base64' }}</p>
      </app-catalog-variant>
      <app-catalog-variant label="เส้นหนา · น้ำเงิน">
        <app-sf-signature #ink strokeColor="#1b6ef3" [strokeWidth]="4" backgroundColor="#fff8e7" />
        <div class="actions">
          <button type="button" class="e-btn e-small e-outline" (click)="ink.clear()">ล้าง</button>
        </div>
      </app-catalog-variant>
      <app-catalog-variant label="อ่านอย่างเดียว">
        <app-sf-signature strokeColor="#5f6368" backgroundColor="#f1f3f4" [readonly]="true" />
      </app-catalog-variant>
      <app-catalog-variant label="ปิดใช้">
        <app-sf-signature strokeColor="#202124" backgroundColor="#ffffff" [disabled]="true" />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    .actions { display: flex; flex-wrap: wrap; gap: var(--space-2); margin-top: var(--space-2); }
    .fine { margin: var(--space-2) 0 0; color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class SfSignatureDemo {
  protected readonly options = sfCatalogOptions<SfSignatureOptions>();
  protected readonly image = signal('');
}
