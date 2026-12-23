/** Folders of the sample operations inbox. Starred is a view, not a stored folder. */
export type InboxFolder = 'inbox' | 'starred' | 'sent' | 'archive';

export type InboxBox = 'inbox' | 'sent' | 'archive';

export type InboxFlag = 'urgent' | 'pending' | 'fyi';

export interface InboxReply {
  id: string;
  from: string;
  body: string;
  at: string;
}

export interface InboxRelated {
  /** i18n key of the link label. */
  labelKey: string;
  route: string;
}

export interface InboxMessage {
  id: string;
  folder: InboxBox;
  from: string;
  email: string;
  subject: string;
  preview: string;
  body: string;
  at: string;
  unread: boolean;
  starred: boolean;
  flag?: InboxFlag;
  /** People on the thread, including the sender. */
  thread?: number;
  related?: InboxRelated;
  replies: readonly InboxReply[];
}

export const INBOX_FOLDERS: readonly InboxFolder[] = ['inbox', 'starred', 'sent', 'archive'];

export interface ComposeDraft {
  to: string;
  subject: string;
  body: string;
}

export type ComposeField = 'to' | 'subject' | 'body';

/** Messages that belong on a folder tab. Starred includes every starred message that is not archived. */
export function inFolder(message: InboxMessage, folder: InboxFolder): boolean {
  if (folder === 'starred') return message.starred && message.folder !== 'archive';
  return message.folder === folder;
}

export function matchesQuery(message: InboxMessage, query: string): boolean {
  const needle = query.trim().toLocaleLowerCase('th');
  if (!needle) return true;
  const hay = `${message.from} ${message.email} ${message.subject} ${message.preview} ${message.body}`.toLocaleLowerCase('th');
  return hay.includes(needle);
}

export function visibleMessages(
  messages: readonly InboxMessage[],
  folder: InboxFolder,
  query: string,
  unreadOnly: boolean,
): InboxMessage[] {
  return messages.filter((message) => {
    if (!inFolder(message, folder)) return false;
    if (unreadOnly && !message.unread) return false;
    return matchesQuery(message, query);
  });
}

/** Inbox badge is unread mail. The other tabs show how many messages they hold. */
export function folderCount(messages: readonly InboxMessage[], folder: InboxFolder): number {
  const rows = messages.filter((message) => inFolder(message, folder));
  if (folder === 'inbox') return rows.filter((message) => message.unread).length;
  return rows.length;
}

export function unreadCount(messages: readonly InboxMessage[]): number {
  return messages.filter((message) => message.folder === 'inbox' && message.unread).length;
}

export function urgentCount(messages: readonly InboxMessage[]): number {
  return messages.filter((message) => message.folder === 'inbox' && message.flag === 'urgent').length;
}

export function composeIssues(draft: ComposeDraft): ComposeField[] {
  const missing: ComposeField[] = [];
  if (!draft.to.trim()) missing.push('to');
  if (!draft.subject.trim()) missing.push('subject');
  if (!draft.body.trim()) missing.push('body');
  return missing;
}

export function patchMessage(
  messages: readonly InboxMessage[],
  id: string,
  patch: Partial<InboxMessage>,
): InboxMessage[] {
  return messages.map((message) => (message.id === id ? { ...message, ...patch } : message));
}
