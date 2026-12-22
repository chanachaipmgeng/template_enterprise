import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import type { NotificationTone } from '../../../../core/notification-model';
import { NotificationToastComponent } from '../notification-toast';

/** The smallest notification: a tone icon, a short sentence and a close button. */
@Component({
  selector: 'app-notification-simple',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NotificationToastComponent],
  template: `<app-notification-toast [title]="title()" [tone]="tone()" [compact]="true" (closed)="closed.emit()" />`,
  styles: `
    :host { display: block; min-width: 0; }
  `,
})
export class NotificationSimpleComponent {
  readonly title = input.required<string>();
  readonly tone = input<NotificationTone>('success');
  readonly closed = output<void>();
}
