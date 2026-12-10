import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

/** Shape shared by Smart Paste `ChatOptions` and Smart TextArea `ChatParameters`. */
export interface SfAiChatMessage {
  role: string;
  content: string;
}

export interface SfAiChatSettings {
  messages: readonly SfAiChatMessage[];
}

/** Cumulative text for `AIAssistView.addPromptResponse(text, final)`. */
export interface SfAiStreamChunk {
  text: string;
  final: boolean;
}

const REPLY_DELAY_MS = 16;

/**
 * Offline stand-in for Smart Paste, Smart TextArea, AI AssistView, and Inline AI Assist.
 * Responses are canned. Nothing leaves the browser.
 *
 * Smart Paste reads `FIELD name^^^value` lines. Smart TextArea accepts only strings
 * that start with `OK:[`. Assist views should pass each chunk to `addPromptResponse`.
 */
@Injectable({ providedIn: 'root' })
export class SfAiMockService {
  /** Assignable to `SmartPasteButton.aiAssistHandler`. */
  readonly smartPasteHandler = (settings: SfAiChatSettings): Promise<string> => this.smartPaste(settings);

  /** Assignable to `SmartTextArea.aiSuggestionHandler`. */
  readonly smartSuggestHandler = (settings: SfAiChatSettings): Promise<string> => this.smartSuggest(settings);

  smartPaste(settings: SfAiChatSettings): Promise<string> {
    return Promise.resolve(pasteResponse(settings));
  }

  smartSuggest(settings: SfAiChatSettings): Promise<string> {
    return Promise.resolve(suggestResponse(settings));
  }

  stream(prompt: string): Observable<SfAiStreamChunk> {
    const full = replyText(prompt);
    return new Observable((subscriber) => {
      let index = 0;
      const timer = setInterval(() => {
        index = Math.min(full.length, index + 12);
        const final = index >= full.length;
        subscriber.next({ text: full.slice(0, index), final });
        if (final) {
          clearInterval(timer);
          subscriber.complete();
        }
      }, REPLY_DELAY_MS);
      return () => clearInterval(timer);
    });
  }
}

function message(settings: SfAiChatSettings, role: string): string {
  return settings.messages.find((entry) => entry.role === role)?.content ?? '';
}

function pasteResponse(settings: SfAiChatSettings): string {
  const system = message(settings, 'system');
  const user = message(settings, 'user');
  const userData = user.includes('USER_DATA:') ? (user.split('USER_DATA:').pop() ?? '') : user;
  const fields = [...system.matchAll(/FIELD\s+(\S+?)\^\^\^/g)].map((match) => match[1] ?? '');
  const names = fields.length ? fields : ['name', 'email', 'phone'];
  const pairs = readPairs(userData);
  return names
    .filter((name) => name.length > 0)
    .map((name) => `FIELD ${name}^^^${valueFor(name, pairs, userData.trim().length > 0)}`)
    .join('\n');
}

function readPairs(text: string): Map<string, string> {
  const pairs = new Map<string, string>();
  for (const line of text.split(/\r?\n/)) {
    const splitAt = line.includes(':') ? line.indexOf(':') : line.indexOf('=');
    if (splitAt <= 0) continue;
    const key = line.slice(0, splitAt).trim().toLowerCase();
    const value = line.slice(splitAt + 1).trim();
    if (key && value) pairs.set(key, value);
  }
  return pairs;
}

const FIELD_GROUPS: readonly { keys: readonly string[]; empty: string }[] = [
  { keys: ['name', 'fullname', 'ชื่อ'], empty: 'มาลา ศรีสุข' },
  { keys: ['email', 'mail', 'อีเมล'], empty: 'mala@example.com' },
  { keys: ['phone', 'tel', 'mobile', 'โทร'], empty: '0812345678' },
  { keys: ['date', 'วันที่'], empty: '11/12/2026' },
];

function valueFor(field: string, pairs: Map<string, string>, hasClipboard: boolean): string {
  const key = field.toLowerCase();
  const group = FIELD_GROUPS.find((entry) => entry.keys.some((alias) => key === alias || key.includes(alias)));
  const labels = group?.keys ?? [key];
  for (const [label, value] of pairs) {
    if (labels.some((alias) => label === alias || label.includes(alias))) return value;
  }
  if (!hasClipboard && group) return group.empty;
  return 'NO_DATA';
}

function suggestResponse(settings: SfAiChatSettings): string {
  const user = [...settings.messages].reverse().find((entry) => entry.role === 'user')?.content ?? '';
  const before = user.includes('USER_TEXT:') ? (user.split('USER_TEXT:').pop() ?? '').split('^^^')[0] ?? '' : user;
  const trimmed = before.trim();
  const continuation = trimmed.endsWith('รายงาน') ? 'ประจำสัปดาห์ฉบับนี้' : 'ตามรายการที่บันทึกไว้';
  return `OK:[${continuation}]`;
}

function replyText(prompt: string): string {
  const asked = prompt.trim();
  const lead = 'คำตอบจำลองจาก SfAiMockService ไม่ได้เรียกโมเดลจริง';
  if (!asked) return lead;
  return `${lead} คุณส่งว่า «${asked.slice(0, 160)}»`;
}
