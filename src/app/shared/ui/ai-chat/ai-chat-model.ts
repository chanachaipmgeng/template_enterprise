import type { Observable } from 'rxjs';

/** Pure helpers for the AI chat blocks. Components keep the state, these keep the rules. */

export type ChatRole = 'user' | 'ai';
export type ChatFeedback = 'up' | 'down' | null;
export type ChatActionId = 'copy' | 'like' | 'dislike' | 'edit' | 'share' | 'download' | 'regenerate';

/** An image a person attached to a prompt. It stays in the browser: `url` is an object URL or a data URL. */
export interface ChatImage {
  name: string;
  url: string;
  alt: string;
}

export interface ChatMessage {
  id: string;
  role: ChatRole;
  text: string;
  /** ISO time. */
  at: string;
  image?: ChatImage | null;
  /** True after a prompt was changed and sent again. */
  edited?: boolean;
  feedback?: ChatFeedback;
  /** True while the reply is still being written. */
  streaming?: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  /** ISO time of the last change. Sessions are listed by it. */
  updatedAt: string;
  messages: readonly ChatMessage[];
}

/** One chunk of a reply. `text` is everything written so far, not just the new part. */
export interface ChatChunk {
  text: string;
  final: boolean;
}

/**
 * Writes the reply to a prompt. It emits the whole reply so far each time (`final` on the last one) and completes.
 * `image` is the picture that came with the prompt, if any. Pass your own to use a real service.
 */
export type ChatAssist = (prompt: string, image: ChatImage | null) => Observable<ChatChunk>;

export type ChatBlock = { type: 'p'; text: string } | { type: 'list'; items: string[] };

export type ChatDayGroup = 'today' | 'yesterday' | 'earlier';

export interface ChatSessionGroup {
  key: ChatDayGroup;
  sessions: ChatSession[];
}

export function appendMessage(list: readonly ChatMessage[], message: ChatMessage): ChatMessage[] {
  return [...list, message];
}

export function patchChatMessage(list: readonly ChatMessage[], id: string, change: Partial<ChatMessage>): ChatMessage[] {
  return list.map((message) => (message.id === id ? { ...message, ...change } : message));
}

/**
 * Changes the text of a prompt and drops everything after it, so the reply can be written again.
 * Returns the same list when the message is not a prompt of the person or the new text is empty.
 */
export function editUserMessage(list: readonly ChatMessage[], id: string, text: string): readonly ChatMessage[] {
  const index = list.findIndex((message) => message.id === id);
  const next = text.trim();
  if (index < 0 || list[index].role !== 'user' || !next) return list;
  const edited = { ...list[index], text: next, edited: list[index].text.trim() !== next || !!list[index].edited };
  return [...list.slice(0, index), edited];
}

/** The list without the replies that follow the last prompt. */
export function withoutTrailingReplies(list: readonly ChatMessage[]): ChatMessage[] {
  let end = list.length;
  while (end > 0 && list[end - 1].role === 'ai') end--;
  return list.slice(0, end);
}

export function lastUserMessage(list: readonly ChatMessage[]): ChatMessage | null {
  for (let i = list.length - 1; i >= 0; i--) if (list[i].role === 'user') return list[i];
  return null;
}

export function lastAiIndex(list: readonly ChatMessage[]): number {
  for (let i = list.length - 1; i >= 0; i--) if (list[i].role === 'ai') return i;
  return -1;
}

/** A reply can be written again when the chat is quiet and the last message is a reply that follows a prompt. */
export function canRegenerate(list: readonly ChatMessage[], busy: boolean): boolean {
  if (busy || list.length < 2) return false;
  return list[list.length - 1].role === 'ai' && lastUserMessage(list) !== null;
}

/** Like or dislike. Choosing the same one again takes it back. */
export function setFeedback(list: readonly ChatMessage[], id: string, value: 'up' | 'down'): ChatMessage[] {
  return list.map((message) =>
    message.id === id && message.role === 'ai' ? { ...message, feedback: message.feedback === value ? null : value } : message,
  );
}

export interface TranscriptLabels {
  you: string;
  ai: string;
}

/** The whole chat as plain text, one block per message, for Download chat and Share. */
export function transcriptText(list: readonly ChatMessage[], labels: TranscriptLabels, locale = 'th'): string {
  const format = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' });
  return list
    .map((message) => {
      const who = message.role === 'user' ? labels.you : labels.ai;
      const when = format.format(new Date(message.at));
      const image = message.image ? `\n[${message.image.name}]` : '';
      return `${who} (${when})${image}\n${message.text}`;
    })
    .join('\n\n');
}

/** A short title for a chat from its first prompt: one line, cut on a space when it is long. */
export function sessionTitle(prompt: string, max = 32): string {
  const line = prompt.replace(/\s+/g, ' ').trim();
  if (line.length <= max) return line;
  const cut = line.slice(0, max);
  const space = cut.lastIndexOf(' ');
  return `${(space > max / 2 ? cut.slice(0, space) : cut).trim()}…`;
}

function dayStart(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

/** Groups chats under Today, Yesterday and Earlier, newest first inside each. Empty groups are left out. */
export function groupSessionsByDay(sessions: readonly ChatSession[], now = new Date()): ChatSessionGroup[] {
  const today = dayStart(now);
  const day = 24 * 3_600_000;
  const groups: Record<ChatDayGroup, ChatSession[]> = { today: [], yesterday: [], earlier: [] };
  for (const session of [...sessions].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))) {
    const start = dayStart(new Date(session.updatedAt));
    groups[start >= today ? 'today' : start >= today - day ? 'yesterday' : 'earlier'].push(session);
  }
  return (['today', 'yesterday', 'earlier'] as const).filter((key) => groups[key].length).map((key) => ({ key, sessions: groups[key] }));
}

/** Puts the session in the list: replaces the one with the same id, or adds it at the front. */
export function upsertSession(list: readonly ChatSession[], session: ChatSession): ChatSession[] {
  return list.some((item) => item.id === session.id)
    ? list.map((item) => (item.id === session.id ? session : item))
    : [session, ...list];
}

export function removeSession(list: readonly ChatSession[], id: string): ChatSession[] {
  return list.filter((session) => session.id !== id);
}

/** The session to open after `id` is deleted: the one now at its place, else the last, else none. */
export function sessionAfterRemoval(list: readonly ChatSession[], id: string): string | null {
  const index = list.findIndex((session) => session.id === id);
  const rest = list.filter((session) => session.id !== id);
  if (rest.length === 0) return null;
  return rest[Math.min(Math.max(index, 0), rest.length - 1)].id;
}

const LIST_LINE = /^\s*(?:[-*•]|\d+[.)])\s+(.*)$/;

/** Splits a reply into paragraphs and bullet lists. Reply text is drawn as text, never as HTML. */
export function chatBlocks(text: string): ChatBlock[] {
  const blocks: ChatBlock[] = [];
  let paragraph: string[] = [];
  const flush = () => {
    if (paragraph.length) blocks.push({ type: 'p', text: paragraph.join(' ') });
    paragraph = [];
  };
  for (const line of text.split(/\r?\n/)) {
    const item = LIST_LINE.exec(line);
    if (item) {
      flush();
      const last = blocks[blocks.length - 1];
      if (last?.type === 'list') last.items.push(item[1]);
      else blocks.push({ type: 'list', items: [item[1]] });
    } else if (!line.trim()) {
      flush();
    } else {
      paragraph.push(line.trim());
    }
  }
  flush();
  return blocks;
}
