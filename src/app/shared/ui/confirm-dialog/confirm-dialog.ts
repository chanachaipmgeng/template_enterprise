import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { SfDialogComponent } from '../../sf/sf-dialog/sf-dialog';

@Component({
  selector: 'app-confirm-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfDialogComponent],
  template: `
    <app-sf-dialog
      [visible]="visible()"
      [header]="title()"
      width="420px"
      (closed)="cancelled.emit()"
    >
      <p>{{ message() }}</p>
      <div footer class="confirm-actions">
        <button type="button" class="e-btn" (click)="cancelled.emit()">ยกเลิก</button>
        <button type="button" class="e-btn e-primary" (click)="confirmed.emit()">{{ confirmLabel() }}</button>
      </div>
    </app-sf-dialog>
  `,
  styles: `
    .confirm-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 16px; }
  `,
})
export class ConfirmDialogComponent {
  readonly visible = input(false);
  readonly title = input('ยืนยัน');
  readonly message = input('');
  readonly confirmLabel = input('ยืนยัน');
  readonly confirmed = output<void>();
  readonly cancelled = output<void>();
}
