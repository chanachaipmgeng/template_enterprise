import { ChangeDetectionStrategy, Component, input, model, output } from '@angular/core';
import { sampleVisualMessages } from '../ai-chat-samples';
import type { ChatActionId, ChatAssist, ChatMessage } from '../ai-chat-model';
import { ChatComponent, type ChatActivity, type ChatToolId } from '../chat';

/**
 * A chat with pictures. A prompt can carry an image (the picture button in the box), every message shows who wrote it
 * and how long ago, and the last reply can be written again. Above the box: Regenerate and Download chat. Prompts keep
 * only Edit; replies have no buttons of their own, so the thread stays calm.
 */
@Component({
  selector: 'app-chat-visual',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ChatComponent],
  template: `
    <div class="cv ui-panel">
      <app-chat
        [(messages)]="messages"
        [assist]="assist()"
        [userActions]="userActions"
        [replyActions]="replyActions"
        [tools]="tools"
        [allowImage]="true"
        [height]="height()"
        (activity)="activity.emit($event)"
      />
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .cv { --panel-pad: var(--space-4); }
  `,
})
export class ChatVisualComponent {
  readonly messages = model<readonly ChatMessage[]>(sampleVisualMessages());
  readonly assist = input<ChatAssist | null>(null);
  readonly height = input('34rem');
  readonly activity = output<ChatActivity>();

  protected readonly userActions: readonly ChatActionId[] = ['edit'];
  protected readonly replyActions: readonly ChatActionId[] = [];
  protected readonly tools: readonly ChatToolId[] = ['regenerate', 'download'];
}
