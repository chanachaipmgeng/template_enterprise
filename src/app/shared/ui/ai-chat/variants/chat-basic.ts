import { ChangeDetectionStrategy, Component, input, model, output } from '@angular/core';
import { sampleBasicMessages, SAMPLE_CHAT_SUGGESTIONS } from '../ai-chat-samples';
import type { ChatActionId, ChatAssist, ChatMessage } from '../ai-chat-model';
import { ChatComponent, type ChatActivity } from '../chat';

/**
 * A plain conversation. Under the person's own messages: Edit and Copy. Under each reply: Like, Dislike, Copy, Share and
 * Download. Edit a prompt and it is sent again; the replies after it are dropped.
 */
@Component({
  selector: 'app-chat-basic',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ChatComponent],
  template: `
    <div class="cb ui-panel">
      <app-chat
        [(messages)]="messages"
        [assist]="assist()"
        [userActions]="userActions"
        [replyActions]="replyActions"
        [suggestions]="suggestions()"
        [height]="height()"
        [note]="true"
        (activity)="activity.emit($event)"
      />
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .cb { --panel-pad: var(--space-4); }
  `,
})
export class ChatBasicComponent {
  readonly messages = model<readonly ChatMessage[]>(sampleBasicMessages());
  readonly assist = input<ChatAssist | null>(null);
  readonly suggestions = input<readonly string[]>(SAMPLE_CHAT_SUGGESTIONS);
  readonly height = input('32rem');
  readonly activity = output<ChatActivity>();

  protected readonly userActions: readonly ChatActionId[] = ['edit', 'copy'];
  protected readonly replyActions: readonly ChatActionId[] = ['like', 'dislike', 'copy', 'share', 'download'];
}
