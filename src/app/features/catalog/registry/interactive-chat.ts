import { type SfCatalogEntry } from '../../../shared/sf/catalog-demo/catalog-model';
import { define, flag } from './define';
import { aiAssistViewDemo, chatUiDemo, inlineAiAssistDemo } from './loaders';
import { PKG } from './pkg';

export const INTERACTIVE_CHAT_ENTRIES: readonly SfCatalogEntry[] = [
  define({
    id: 'ai-assistview',
    group: 'interactive-chat',
    label: 'AI AssistView',
    status: 'wrapped',
    pkg: PKG.interactiveChat,
    wrapper: 'src/app/shared/sf/sf-ai-assistview/sf-ai-assistview.ts',
    features: ['Prompts', 'Prompt suggestions', 'Streaming response', 'Toolbar', 'Custom views', 'Attachments', 'Templates'],
    toggles: [
      flag('toolbar', 'Toolbar'),
      flag('views', 'Custom views'),
      flag('attachments', 'Attachments', { option: 'enableAttachments' }),
      flag('templates', 'Templates'),
    ],
    usage: `<app-sf-ai-assistview\n  [promptSuggestions]="suggestions"\n  [assist]="(prompt) => ai.stream(prompt)"\n  [enableAttachments]="false"\n/>\n// แต่ละ chunk ถูกส่งด้วย addPromptResponse(chunk.text, chunk.final)`,
    demo: aiAssistViewDemo,
  }),
  define({
    id: 'chat-ui',
    group: 'interactive-chat',
    label: 'Chat UI',
    status: 'wrapped',
    pkg: PKG.interactiveChat,
    wrapper: 'src/app/shared/sf/sf-chat-ui/sf-chat-ui.ts',
    features: ['User', 'Messages', 'Typing indicator', 'Timestamps', 'Message toolbar', 'Load on demand', 'Mention', 'Attachments'],
    toggles: [
      flag('typing', 'Typing indicator'),
      flag('showTimeStamp', 'Timestamps', { option: 'showTimeStamp', defaultOn: true }),
      flag('loadOnDemand', 'Load on demand', { option: 'loadOnDemand' }),
      flag('mention', 'Mention', { defaultOn: true }),
      flag('enableAttachments', 'Attachments', { option: 'enableAttachments' }),
    ],
    usage: `<app-sf-chat-ui\n  [user]="me"\n  [messages]="messages"\n  headerText="แชททีม"\n  [showTimeStamp]="true"\n  [typingUsers]="typing"\n  [mentionUsers]="people"\n  [loadOnDemand]="false"\n  [enableAttachments]="false"\n  (messageSend)="onSend($event)"\n/>`,
    demo: chatUiDemo,
  }),
  define({
    id: 'inline-ai-assist',
    group: 'interactive-chat',
    label: 'Inline AI Assist',
    status: 'wrapped',
    pkg: PKG.interactiveChat,
    pkgVerified: false,
    pkgNote: 'ไม่มี Inline AI Assist ใน interactive-chat 32.2.9 — SfInlineAiAssistComponent เป็นตัวแทนในเครื่อง ไม่ใช่คอมโพเนนต์ของ Syncfusion',
    wrapper: 'src/app/shared/sf/sf-inline-ai-assist/sf-inline-ai-assist.ts',
    features: ['Target anchoring', 'Prompt popup', 'Command items', 'Response items', 'Streaming'],
    usage: `// ตัวแทนในเครื่อง: interactive-chat 32.2.9 ไม่มี Inline AI Assist\n<app-sf-inline-ai-assist target="#note" [commands]="commands" />\n// สตรีมใช้ SfAiMockService.stream แบบเดียวกับ AI AssistView`,
    demo: inlineAiAssistDemo,
  }),
];
