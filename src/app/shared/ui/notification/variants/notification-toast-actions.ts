import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { NotificationToastComponent } from '../notification-toast';

/** Update announcement with a picture tile and two choices: look now, or later. */
@Component({
  selector: 'app-notification-toast-actions',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NotificationToastComponent],
  template: `
    <app-notification-toast [title]="title()" [text]="text()" art="sparkle" [closable]="false">
      <button toastActions type="button" class="e-btn e-small e-primary ui-press" (click)="primary.emit()">{{ primaryLabel() }}</button>
      <button toastActions type="button" class="e-btn e-small e-flat ui-press" (click)="secondary.emit()">{{ secondaryLabel() }}</button>
    </app-notification-toast>
  `,
  styles: `
    :host { display: block; min-width: 0; }
  `,
})
export class NotificationToastActionsComponent {
  readonly title = input.required<string>();
  readonly text = input('');
  readonly primaryLabel = input('ดูเลย');
  readonly secondaryLabel = input('ไว้ทีหลัง');
  readonly primary = output<void>();
  readonly secondary = output<void>();
}
