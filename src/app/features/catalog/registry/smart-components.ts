import { type SfCatalogEntry } from '../../../shared/sf/catalog-demo/catalog-model';
import { choose, define, flag } from './define';
import { smartPasteDemo, smartTextAreaDemo } from './loaders';
import { PKG } from './pkg';

export const SMART_COMPONENTS_ENTRIES: readonly SfCatalogEntry[] = [
  define({
    id: 'smart-paste',
    group: 'smart-components',
    label: 'Smart Paste',
    status: 'wrapped',
    pkg: PKG.buttons,
    wrapper: 'src/app/shared/sf/sf-smart-paste/sf-smart-paste.ts',
    features: ['AI handler', 'Field descriptions', 'Paste-to-form mapping', 'Button styling'],
    toggles: [
      flag('isPrimary', 'Button styling', { option: 'isPrimary', defaultOn: true }),
      choose('iconPosition', 'Button styling', [
        { label: 'Left', value: 'Left' },
        { label: 'Right', value: 'Right' },
      ], 'Left', 'iconPosition'),
      flag('disabled', 'Button styling', { option: 'disabled' }),
    ],
    usage: `<app-sf-smart-paste\n  [fields]="fields"\n  [aiAssistHandler]="ai.smartPasteHandler"\n  content="วางอัจฉริยะ"\n  [options]="{ isPrimary: true, iconPosition: 'Left' }"\n/>\n// fields[].description ถูกเขียนลง data-smartpaste-description\n// ผลลัพธ์เป็นบรรทัด FIELD name^^^value`,
    demo: smartPasteDemo,
  }),
  define({
    id: 'smart-textarea',
    group: 'smart-components',
    label: 'Smart TextArea',
    status: 'wrapped',
    pkg: PKG.inputs,
    wrapper: 'src/app/shared/sf/sf-smart-textarea/sf-smart-textarea.ts',
    features: ['userRole', 'userPhrases', 'AI suggestion handler', 'Suggestion popup', 'Float label'],
    toggles: [
      choose('showSuggestionOnPopup', 'Suggestion popup', [
        { label: 'None', value: 'None' },
        { label: 'Enable', value: 'Enable' },
        { label: 'Disable', value: 'Disable' },
      ], 'None', 'showSuggestionOnPopup'),
      choose('floatLabelType', 'Float label', [
        { label: 'Auto', value: 'Auto' },
        { label: 'Always', value: 'Always' },
        { label: 'Never', value: 'Never' },
      ], 'Auto', 'floatLabelType'),
    ],
    usage: `<app-sf-smart-textarea\n  [userRole]="role"\n  [userPhrases]="phrases"\n  [aiSuggestionHandler]="ai.smartSuggestHandler"\n  placeholder="บันทึก"\n  [options]="{ showSuggestionOnPopup: 'None', floatLabelType: 'Auto' }"\n/>\n// ผลลัพธ์ของ handler ต้องขึ้นต้นด้วย OK:[`,
    demo: smartTextAreaDemo,
  }),
];
