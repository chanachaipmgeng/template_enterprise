import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { NotificationToastComponent } from '../notification-toast';

/** One-line confirmation with two quiet actions, for example "Message sent  View  Undo". */
@Component({
  selector: 'app-notification-message-undo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NotificationToastComponent],
  template: `
    <app-notification-toast [title]="title()" tone="success" [compact]="true" (closed)="closed.emit()">
      <button toastActions type="button" class="e-btn e-small e-flat ui-press" (click)="view.emit()">{{ viewLabel() }}</button>
      <button toastActions type="button" class="e-btn e-small e-flat ui-press" (click)="undo.emit()">{{ undoLabel() }}</button>
    </app-notification-toast>
  `,
  styles: `
    :host { display: block; min-width: 0; }
  `,
})
export class NotificationMessageUndoComponent {
  readonly title = input.required<string>();
  readonly viewLabel = input('ดู');
  readonly undoLabel = input('เลิกทำ');
  readonly view = output<void>();
  readonly undo = output<void>();
  readonly closed = output<void>();
}
