import {
  appendMessage,
  canRegenerate,
  chatBlocks,
  editUserMessage,
  groupSessionsByDay,
  lastAiIndex,
  lastUserMessage,
  patchChatMessage,
  removeSession,
  sessionAfterRemoval,
  sessionTitle,
  setFeedback,
  transcriptText,
  upsertSession,
  withoutTrailingReplies,
  type ChatMessage,
  type ChatSession,
} from './ai-chat-model';

function msg(id: string, role: 'user' | 'ai', text = id, patch: Partial<ChatMessage> = {}): ChatMessage {
  return { id, role, text, at: '2026-12-22T09:00:00.000Z', ...patch };
}

function session(id: string, updatedAt: string): ChatSession {
  return { id, title: id, updatedAt, messages: [] };
}

describe('ai chat model', () => {
  const chat = [msg('u1', 'user'), msg('a1', 'ai'), msg('u2', 'user'), msg('a2', 'ai')];

  it('appends and patches without changing the original list', () => {
    const next = appendMessage(chat, msg('u3', 'user'));
    expect(next.length).toBe(5);
    expect(chat.length).toBe(4);
    expect(patchChatMessage(chat, 'a2', { streaming: true })[3].streaming).toBe(true);
    expect(chat[3].streaming).toBeUndefined();
  });

  it('edits a prompt and drops what came after it', () => {
    const next = editUserMessage(chat, 'u1', '  new text ');
    expect(next.map((m) => m.id)).toEqual(['u1']);
    expect(next[0].text).toBe('new text');
    expect(next[0].edited).toBe(true);
  });

  it('does not change the list for a reply, an unknown id or empty text', () => {
    expect(editUserMessage(chat, 'a1', 'x')).toBe(chat);
    expect(editUserMessage(chat, 'zz', 'x')).toBe(chat);
    expect(editUserMessage(chat, 'u1', '   ')).toBe(chat);
  });

  it('does not mark a prompt edited when the text is the same', () => {
    const next = editUserMessage([msg('u1', 'user', 'same')], 'u1', 'same');
    expect(next[0].edited).toBe(false);
  });

  it('drops trailing replies and finds the last prompt', () => {
    expect(withoutTrailingReplies(chat).map((m) => m.id)).toEqual(['u1', 'a1', 'u2']);
    expect(withoutTrailingReplies([msg('a', 'ai')])).toEqual([]);
    expect(lastUserMessage(chat)?.id).toBe('u2');
    expect(lastUserMessage([])).toBeNull();
    expect(lastAiIndex(chat)).toBe(3);
    expect(lastAiIndex([msg('u', 'user')])).toBe(-1);
  });

  it('can regenerate only a quiet chat that ends with a reply after a prompt', () => {
    expect(canRegenerate(chat, false)).toBe(true);
    expect(canRegenerate(chat, true)).toBe(false);
    expect(canRegenerate(chat.slice(0, 3), false)).toBe(false);
    expect(canRegenerate([msg('a', 'ai')], false)).toBe(false);
    expect(canRegenerate([], false)).toBe(false);
  });

  it('toggles feedback and keeps the two choices exclusive', () => {
    const up = setFeedback(chat, 'a1', 'up');
    expect(up[1].feedback).toBe('up');
    const down = setFeedback(up, 'a1', 'down');
    expect(down[1].feedback).toBe('down');
    expect(setFeedback(down, 'a1', 'down')[1].feedback).toBeNull();
    expect(setFeedback(chat, 'u1', 'up')[0].feedback).toBeUndefined();
  });

  it('writes the chat as text with who spoke and the image name', () => {
    const text = transcriptText(
      [msg('u1', 'user', 'hello', { image: { name: 'a.png', url: 'blob:x', alt: 'a' } }), msg('a1', 'ai', 'hi')],
      { you: 'You', ai: 'AI' },
      'en',
    );
    expect(text).toContain('You (');
    expect(text).toContain('[a.png]');
    expect(text).toContain('\nhello');
    expect(text).toContain('AI (');
    expect(text.split('\n\n').length).toBe(2);
  });

  it('makes a one line title and cuts long ones on a space', () => {
    expect(sessionTitle('  short \n prompt ')).toBe('short prompt');
    const title = sessionTitle('alpha beta gamma delta epsilon zeta eta theta', 20);
    expect(title.endsWith('…')).toBe(true);
    expect(title.length).toBeLessThanOrEqual(21);
    expect(title).not.toContain('  ');
  });

  it('groups sessions by day, newest first, leaving out empty groups', () => {
    const now = new Date(2026, 11, 22, 15, 0, 0);
    const groups = groupSessionsByDay(
      [
        session('old', new Date(2026, 11, 1, 9).toISOString()),
        session('t1', new Date(2026, 11, 22, 8).toISOString()),
        session('t2', new Date(2026, 11, 22, 12).toISOString()),
        session('y', new Date(2026, 11, 21, 23).toISOString()),
      ],
      now,
    );
    expect(groups.map((g) => g.key)).toEqual(['today', 'yesterday', 'earlier']);
    expect(groups[0].sessions.map((s) => s.id)).toEqual(['t2', 't1']);
    expect(groupSessionsByDay([session('t', now.toISOString())], now).map((g) => g.key)).toEqual(['today']);
    expect(groupSessionsByDay([], now)).toEqual([]);
  });

  it('upserts, removes and picks the session after a removal', () => {
    const list = [session('a', '1'), session('b', '2'), session('c', '3')];
    expect(upsertSession(list, { ...list[1], title: 'B' })[1].title).toBe('B');
    expect(upsertSession(list, session('d', '4'))[0].id).toBe('d');
    expect(removeSession(list, 'b').map((s) => s.id)).toEqual(['a', 'c']);
    expect(sessionAfterRemoval(list, 'b')).toBe('c');
    expect(sessionAfterRemoval(list, 'c')).toBe('b');
    expect(sessionAfterRemoval([session('a', '1')], 'a')).toBeNull();
  });

  it('splits a reply into paragraphs and bullet lists', () => {
    const blocks = chatBlocks('Here are sites:\n- One\n- Two\n\nThen a note\nsecond line\n1. Last');
    expect(blocks).toEqual([
      { type: 'p', text: 'Here are sites:' },
      { type: 'list', items: ['One', 'Two'] },
      { type: 'p', text: 'Then a note second line' },
      { type: 'list', items: ['Last'] },
    ]);
    expect(chatBlocks('')).toEqual([]);
  });
});
