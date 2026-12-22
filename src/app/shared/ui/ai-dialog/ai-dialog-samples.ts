import type { MessageKey } from '../../../core/i18n';
import type { FeedbackReason } from './ai-dialog-model';

/** Design styles offered in the generator. `key` is the i18n key of the label. */
export const AI_DESIGN_STYLES: readonly { id: string; key: MessageKey }[] = [
  { id: 'poster', key: 'aiDlgStylePoster' },
  { id: 'banner', key: 'aiDlgStyleBanner' },
  { id: 'logo', key: 'aiDlgStyleLogo' },
  { id: 'icon', key: 'aiDlgStyleIcon' },
];

/** Reasons shown in the feedback dialog. `key` is the i18n key of the label. */
export const AI_FEEDBACK_REASONS: readonly { id: FeedbackReason; key: MessageKey }[] = [
  { id: 'incorrect', key: 'aiDlgReasonIncorrect' },
  { id: 'missing', key: 'aiDlgReasonMissing' },
  { id: 'ignored', key: 'aiDlgReasonIgnored' },
];
