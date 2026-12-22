import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import type { NotificationGlyphName } from '../../../../core/notification-model';
import { NotificationToastComponent } from '../notification-toast';

/** Promotional card: a picture tile, title with a close button, short text and one call to action. */
@Component({
  selector: 'app-notification-toast-promo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NotificationToastComponent],
  template: `
    <app-notification-toast [title]="title()" [text]="text()" tone="warning" [art]="art()" (closed)="closed.emit()">
      <button toastActions type="button" class="e-btn e-small e-primary ui-press" (click)="action.emit()">{{ actionLabel() }}</button>
    </app-notification-toast>
  `,
  styles: `
    :host { display: block; min-width: 0; }
  `,
})
export class NotificationToastPromoComponent {
  readonly title = input.required<string>();
  readonly text = input('');
  readonly actionLabel = input.required<string>();
  readonly art = input<NotificationGlyphName>('gift');
  readonly action = output<void>();
  readonly closed = output<void>();
}
