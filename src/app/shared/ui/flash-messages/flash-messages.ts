import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MotionWrapperComponent } from '../../motion/motion-wrapper';

@Component({
  selector: 'app-flash-messages',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MotionWrapperComponent],
  template: `
    @if (message()) {
      <app-motion-wrapper variant="slide-in" [refreshKey]="message()">
        <div class="flash" [attr.data-tone]="tone()" role="status">{{ message() }}</div>
      </app-motion-wrapper>
    }
  `,
  styles: `
    .flash {
      padding: 10px 12px;
      border-radius: var(--radius-nested);
      border: 1px solid var(--border-glass);
      background: var(--surface-glass);
      font-size: 13px;
    }
    .flash[data-tone='success'] { border-color: rgba(16, 185, 129, 0.35); }
    .flash[data-tone='warning'] { border-color: rgba(245, 158, 11, 0.4); }
    .flash[data-tone='error'] { border-color: rgba(244, 63, 94, 0.4); }
  `,
})
export class FlashMessagesComponent {
  readonly message = input('');
  readonly tone = input<'info' | 'success' | 'warning' | 'error'>('info');
}
