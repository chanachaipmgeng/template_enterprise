import { isEmail } from '../modal/modal-model';

/** Pure helpers for the email blocks. Components keep the state, these keep the rules. */

export type EmailFolder = 'inbox' | 'starred' | 'sent' | 'drafts' | 'trash';

export const EMAIL_FOLDERS: readonly EmailFolder[] = ['inbox', 'starred', 'sent', 'drafts', 'trash'];

/** Largest total size of the files on one message. */
export const EMAIL_ATTACH_LIMIT = 10 * 1024 * 1024;

export interface EmailAttachment {
  id: string;
  name: string;
  size: number;
}

export interface EmailDraft {
  from: string;
  to: readonly string[];
  cc: readonly string[];
  bcc: readonly string[];
  subject: string;
  /** Message body as HTML from the rich text editor. */
  body: string;
  attachments: readonly EmailAttachment[];
}

export interface EmailMessage {
  id: string;
  folder: EmailFolder;
  fromName: string;
  fromEmail: string;
  to: readonly string[];
  subject: string;
  /** Paragraphs of plain text. They are drawn as text, never as HTML. */
  body: readonly string[];
  at: string;
  unread: boolean;
  starred: boolean;
  attachments: readonly EmailAttachment[];
}

export interface EmailErrors {
  from: string;
  to: string;
  cc: string;
  bcc: string;
  subject: string;
  body: string;
}

export interface EmailErrorCopy {
  from: string;
  toRequired: string;
  invalid: string;
  subject: string;
  body: string;
}

export interface ParsedRecipients {
  valid: string[];
  invalid: string[];
}

export function emptyDraft(from = ''): EmailDraft {
  return { from, to: [], cc: [], bcc: [], subject: '', body: '', attachments: [] };
}

/**
 * Splits typed or pasted text into addresses. Commas, semicolons, spaces and new lines all separate them,
 * and `Name <a@b.co>` keeps just the address. Repeats and addresses already in `existing` are dropped.
 */
export function parseRecipients(text: string, existing: readonly string[] = []): ParsedRecipients {
  const seen = new Set(existing.map((value) => value.toLowerCase()));
  const valid: string[] = [];
  const invalid: string[] = [];
  for (const raw of text.split(/[\s,;]+/)) {
    const token = raw.replace(/^<|>$/g, '').trim();
    if (!token) continue;
    const key = token.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    (isEmail(token) ? valid : invalid).push(token);
  }
  return { valid, invalid };
}

/** Plain text of an HTML body, for the length check and the preview line. */
export function htmlToText(html: string): string {
  return html
    .replace(/<(br|\/p|\/div|\/li|\/h[1-6])\s*\/?>/gi, ' ')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

export function attachmentsSize(files: readonly EmailAttachment[]): number {
  return files.reduce((sum, file) => sum + file.size, 0);
}

export interface AttachResult {
  attachments: EmailAttachment[];
  /** Names of files that did not fit under the limit. */
  rejected: string[];
}

/** Adds files while the total stays under `limit`. A file that would go past it is rejected, the rest are kept. */
export function addAttachments(
  current: readonly EmailAttachment[],
  incoming: readonly { name: string; size: number }[],
  idFor: (index: number) => string,
  limit = EMAIL_ATTACH_LIMIT,
): AttachResult {
  const attachments = [...current];
  const rejected: string[] = [];
  let total = attachmentsSize(current);
  incoming.forEach((file, index) => {
    if (total + file.size > limit) {
      rejected.push(file.name);
      return;
    }
    total += file.size;
    attachments.push({ id: idFor(index), name: file.name, size: file.size });
  });
  return { attachments, rejected };
}

/** Share of the limit used, from 0 to 1. */
export function attachmentsUsed(files: readonly EmailAttachment[], limit = EMAIL_ATTACH_LIMIT): number {
  return limit <= 0 ? 0 : Math.min(1, attachmentsSize(files) / limit);
}

/**
 * Messages for a draft that cannot be sent yet. An empty string means the field is fine.
 * A recipient list is checked on its own: every address must be an address.
 */
export function validateDraft(draft: EmailDraft, copy: EmailErrorCopy): EmailErrors {
  const bad = (list: readonly string[]) => (list.some((address) => !isEmail(address)) ? copy.invalid : '');
  return {
    from: draft.from ? '' : copy.from,
    to: draft.to.length === 0 ? copy.toRequired : bad(draft.to),
    cc: bad(draft.cc),
    bcc: bad(draft.bcc),
    subject: draft.subject.trim() ? '' : copy.subject,
    body: htmlToText(draft.body) ? '' : copy.body,
  };
}

export function hasEmailErrors(errors: EmailErrors): boolean {
  return Object.values(errors).some(Boolean);
}

/** The first field with an error, in the order they appear on the form. */
export function firstEmailError(errors: EmailErrors): keyof EmailErrors | null {
  const order: (keyof EmailErrors)[] = ['from', 'to', 'cc', 'bcc', 'subject', 'body'];
  return order.find((key) => errors[key]) ?? null;
}

/** True when the draft holds anything a person typed or attached, so discarding it needs a question. */
export function isDraftDirty(draft: EmailDraft): boolean {
  return (
    draft.to.length + draft.cc.length + draft.bcc.length > 0 ||
    draft.subject.trim() !== '' ||
    htmlToText(draft.body) !== '' ||
    draft.attachments.length > 0
  );
}

/** "Re: " in front of a subject, once. Matches "re:" in any case. */
export function replySubject(subject: string): string {
  return /^\s*re:/i.test(subject) ? subject.trim() : `Re: ${subject.trim()}`;
}

export function forwardSubject(subject: string): string {
  return /^\s*fwd?:/i.test(subject) ? subject.trim() : `Fwd: ${subject.trim()}`;
}

/** Messages of one folder, newest first, narrowed by a search over sender, subject and body. */
export function messagesIn(messages: readonly EmailMessage[], folder: EmailFolder, query = ''): EmailMessage[] {
  const needle = query.trim().toLowerCase();
  return messages
    .filter((message) => (folder === 'starred' ? message.starred && message.folder !== 'trash' : message.folder === folder))
    .filter(
      (message) =>
        !needle ||
        [message.fromName, message.fromEmail, message.subject, ...message.body].join(' ').toLowerCase().includes(needle),
    )
    .sort((a, b) => b.at.localeCompare(a.at));
}

/** Unread count for the inbox, and the number of messages for the other folders. */
export function folderCount(messages: readonly EmailMessage[], folder: EmailFolder): number {
  if (folder === 'inbox') return messages.filter((message) => message.folder === 'inbox' && message.unread).length;
  if (folder === 'starred') return messages.filter((message) => message.starred && message.folder !== 'trash').length;
  return messages.filter((message) => message.folder === folder).length;
}

export function patchMessage(messages: readonly EmailMessage[], id: string, change: Partial<EmailMessage>): EmailMessage[] {
  return messages.map((message) => (message.id === id ? { ...message, ...change } : message));
}

/** The message that should be selected after `id` leaves the list: the one now at its place, else the last, else none. */
export function selectionAfterRemoval(visible: readonly EmailMessage[], id: string): string | null {
  const index = visible.findIndex((message) => message.id === id);
  if (index < 0) return visible[0]?.id ?? null;
  const rest = visible.filter((message) => message.id !== id);
  return rest[Math.min(index, rest.length - 1)]?.id ?? null;
}

/** Quoted original under a reply: each line starts with "> ". */
export function quoteMessage(message: Pick<EmailMessage, 'fromName' | 'body'>, header: string): string {
  const quoted = message.body.map((line) => `> ${line}`).join('\n');
  return `${header.replace('{name}', message.fromName)}\n${quoted}`;
}

export function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** The original as HTML for a reply or forward body: an empty line to type in, the header, then the quoted lines. */
export function quoteHtml(message: Pick<EmailMessage, 'fromName' | 'body'>, header: string): string {
  const lines = message.body.map((line) => `<p>${escapeHtml(line)}</p>`).join('');
  return `<p><br></p><p>${escapeHtml(header.replace('{name}', message.fromName))}</p><blockquote>${lines}</blockquote>`;
}

/** A sent draft as a message of the Sent folder. `now` is a parameter so tests do not depend on the clock. */
export function draftToMessage(draft: EmailDraft, id: string, senderName: string, now = new Date()): EmailMessage {
  const text = htmlToText(draft.body);
  return {
    id,
    folder: 'sent',
    fromName: senderName,
    fromEmail: draft.from,
    to: draft.to,
    subject: draft.subject.trim(),
    body: text ? [text] : [],
    at: now.toISOString(),
    unread: false,
    starred: false,
    attachments: draft.attachments,
  };
}
