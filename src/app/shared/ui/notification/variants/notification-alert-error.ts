import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { NotificationToastComponent } from '../notification-toast';

/** Error alert with a short explanation and one way to recover, for example "Try again". It is announced at once. */
@Component({
  selector: 'app-notification-alert-error',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NotificationToastComponent],
  template: `
    <app-notification-toast [title]="title()" [text]="text()" tone="error" [closable]="false">
      <button toastActions type="button" class="e-btn e-small e-primary ui-press" (click)="retry.emit()">{{ retryLabel() }}</button>
    </app-notification-toast>
  `,
  styles: `
    :host { display: block; min-width: 0; }
  `,
})
export class NotificationAlertErrorComponent {
  readonly title = input.required<string>();
  readonly text = input('');
  readonly retryLabel = input('ลองอีกครั้ง');
  readonly retry = output<void>();
}
