import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { SfDialogComponent } from '../../../shared/sf/sf-dialog/sf-dialog';

@Component({
  selector: 'app-catalog-dialog-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfDialogComponent],
  template: `
    <button type="button" class="e-btn e-primary" (click)="open.set(true)">เปิดไดอะล็อก</button>
    <app-sf-dialog header="ตัวอย่าง" width="420px" [visible]="open()" (closed)="open.set(false)">
      <p>ข้อความจำลองในไดอะล็อก ปิดได้จากปุ่มมุมหรือปุ่ม Escape</p>
    </app-sf-dialog>
  `,
})
export class DialogCatalogDemo {
  protected readonly open = signal(false);
}
