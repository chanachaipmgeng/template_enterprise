import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { SfMessageComponent, SfMessageSeverity } from '../../sf/sf-message/sf-message';

const TONE: Record<'info' | 'success' | 'warning' | 'error', SfMessageSeverity> = {
  info: 'Info',
  success: 'Success',
  warning: 'Warning',
  error: 'Error',
};

@Component({
  selector: 'app-flash-messages',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfMessageComponent],
  template: `
    @if (message()) {
      <div class="ui-pop">
        <app-sf-message [content]="message()" [severity]="severity()" variant="Outlined" />
      </div>
    }
  `,
})
export class FlashMessagesComponent {
  readonly message = input('');
  readonly tone = input<'info' | 'success' | 'warning' | 'error'>('info');

  protected readonly severity = computed(() => TONE[this.tone()]);
}
