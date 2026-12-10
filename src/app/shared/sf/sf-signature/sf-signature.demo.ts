import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { sfCatalogOptions } from '../sf-demo';
import { SfSignatureComponent, SfSignatureOptions } from './sf-signature';

@Component({
  selector: 'app-sf-signature-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfSignatureComponent],
  template: `
    <app-sf-signature #pad [options]="options()" (exported)="image.set($event)" />
    <div class="actions">
      <button type="button" class="e-btn e-small e-outline" (click)="pad.undo()">ย้อน</button>
      <button type="button" class="e-btn e-small e-outline" (click)="pad.redo()">ทำซ้ำ</button>
      <button type="button" class="e-btn e-small e-outline" (click)="pad.clear()">ล้าง</button>
      <button type="button" class="e-btn e-small e-outline" (click)="pad.exportImage('Png')">ส่งออก PNG</button>
    </div>
    <p class="fine">{{ image() ? 'ได้ภาพ base64 แล้ว' : 'เซ็นในกรอบ แล้วส่งออกเป็น base64' }}</p>
  `,
  styles: `
    .actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
    .fine { margin: 8px 0 0; }
  `,
})
export class SfSignatureDemo {
  protected readonly options = sfCatalogOptions<SfSignatureOptions>();
  protected readonly image = signal('');
}
