import {
  addAttachments,
  attachmentsSize,
  attachmentsUsed,
  draftToMessage,
  emptyDraft,
  escapeHtml,
  firstEmailError,
  folderCount,
  forwardSubject,
  hasEmailErrors,
  htmlToText,
  isDraftDirty,
  messagesIn,
  parseRecipients,
  patchMessage,
  quoteHtml,
  quoteMessage,
  replySubject,
  selectionAfterRemoval,
  validateDraft,
  type EmailErrorCopy,
  type EmailMessage,
} from './email-model';

const COPY: EmailErrorCopy = { from: 'from', toRequired: 'to', invalid: 'invalid', subject: 'subject', body: 'body' };

function message(id: string, patch: Partial<EmailMessage> = {}): EmailMessage {
  return {
    id,
    folder: 'inbox',
    fromName: 'สมชาย ใจดี',
    fromEmail: 'somchai@demo.local',
    to: ['me@demo.local'],
    subject: `Subject ${id}`,
    body: ['hello world'],
    at: '2026-12-20T10:00:00Z',
    unread: false,
    starred: false,
    attachments: [],
    ...patch,
  };
}

describe('email-model', () => {
  it('splits recipients on commas, semicolons, spaces and lines', () => {
    const parsed = parseRecipients('a@x.co, b@x.co;c@x.co\nnot-an-email  d@x.co');
    expect(parsed.valid).toEqual(['a@x.co', 'b@x.co', 'c@x.co', 'd@x.co']);
    expect(parsed.invalid).toEqual(['not-an-email']);
  });

  it('unwraps angle brackets and drops repeats and existing addresses', () => {
    const parsed = parseRecipients('<A@x.co> a@x.co b@x.co', ['B@x.co']);
    expect(parsed.valid).toEqual(['A@x.co']);
    expect(parsed.invalid).toEqual([]);
  });

  it('turns html into plain text', () => {
    expect(htmlToText('<p>Hello&nbsp;<b>world</b></p><p>Next &amp; last</p>')).toBe('Hello world Next & last');
    expect(htmlToText('<p><br></p>')).toBe('');
  });

  it('adds attachments under the limit and rejects the rest', () => {
    const first = addAttachments([], [{ name: 'a.pdf', size: 600 }, { name: 'b.pdf', size: 600 }], (i) => `f${i}`, 1000);
    expect(first.attachments.map((f) => f.name)).toEqual(['a.pdf']);
    expect(first.rejected).toEqual(['b.pdf']);
    expect(attachmentsSize(first.attachments)).toBe(600);
    expect(attachmentsUsed(first.attachments, 1000)).toBeCloseTo(0.6);
    expect(attachmentsUsed([], 0)).toBe(0);
  });

  it('validates a draft field by field', () => {
    const blank = validateDraft(emptyDraft(), COPY);
    expect(blank).toMatchObject({ from: 'from', to: 'to', subject: 'subject', body: 'body' });
    expect(hasEmailErrors(blank)).toBe(true);
    expect(firstEmailError(blank)).toBe('from');

    const ok = validateDraft({ ...emptyDraft('me@x.co'), to: ['a@x.co'], subject: 'Hi', body: '<p>Hello</p>' }, COPY);
    expect(hasEmailErrors(ok)).toBe(false);
    expect(firstEmailError(ok)).toBeNull();

    const bad = validateDraft({ ...emptyDraft('me@x.co'), to: ['a@x.co', 'oops'], cc: ['nope'], subject: 'Hi', body: 'x' }, COPY);
    expect(bad.to).toBe('invalid');
    expect(bad.cc).toBe('invalid');
    expect(firstEmailError(bad)).toBe('to');
  });

  it('knows when a draft holds anything', () => {
    expect(isDraftDirty(emptyDraft('me@x.co'))).toBe(false);
    expect(isDraftDirty({ ...emptyDraft(), subject: ' ' })).toBe(false);
    expect(isDraftDirty({ ...emptyDraft(), subject: 'Hi' })).toBe(true);
    expect(isDraftDirty({ ...emptyDraft(), body: '<p>x</p>' })).toBe(true);
    expect(isDraftDirty({ ...emptyDraft(), cc: ['a@x.co'] })).toBe(true);
  });

  it('prefixes reply and forward subjects once', () => {
    expect(replySubject('Plan')).toBe('Re: Plan');
    expect(replySubject('RE: Plan')).toBe('RE: Plan');
    expect(forwardSubject('Plan')).toBe('Fwd: Plan');
    expect(forwardSubject('Fw: Plan')).toBe('Fw: Plan');
  });

  it('lists a folder newest first and searches it', () => {
    const all = [
      message('a', { at: '2026-12-01T00:00:00Z' }),
      message('b', { at: '2026-12-03T00:00:00Z', subject: 'Invoice' }),
      message('c', { folder: 'sent' }),
      message('d', { starred: true, folder: 'sent' }),
      message('e', { starred: true, folder: 'trash' }),
    ];
    expect(messagesIn(all, 'inbox').map((m) => m.id)).toEqual(['b', 'a']);
    expect(messagesIn(all, 'inbox', 'invoice').map((m) => m.id)).toEqual(['b']);
    expect(messagesIn(all, 'starred').map((m) => m.id)).toEqual(['d']);
    expect(messagesIn(all, 'trash').map((m) => m.id)).toEqual(['e']);
  });

  it('counts unread for the inbox and totals for the rest', () => {
    const all = [message('a', { unread: true }), message('b'), message('c', { folder: 'drafts' })];
    expect(folderCount(all, 'inbox')).toBe(1);
    expect(folderCount(all, 'drafts')).toBe(1);
    expect(folderCount(all, 'starred')).toBe(0);
  });

  it('patches one message without touching the others', () => {
    const all = [message('a'), message('b')];
    const next = patchMessage(all, 'b', { starred: true });
    expect(next[1].starred).toBe(true);
    expect(next[0]).toBe(all[0]);
  });

  it('picks what to select after a message leaves', () => {
    const list = [message('a'), message('b'), message('c')];
    expect(selectionAfterRemoval(list, 'b')).toBe('c');
    expect(selectionAfterRemoval(list, 'c')).toBe('b');
    expect(selectionAfterRemoval([message('a')], 'a')).toBeNull();
    expect(selectionAfterRemoval(list, 'zzz')).toBe('a');
  });

  it('escapes html and quotes the original for a reply body', () => {
    expect(escapeHtml('a <b> & "c"')).toBe('a &lt;b&gt; &amp; &quot;c&quot;');
    const html = quoteHtml({ fromName: 'Ann', body: ['<hi>'] }, '{name} wrote:');
    expect(html).toContain('<blockquote><p>&lt;hi&gt;</p></blockquote>');
    expect(html).toContain('Ann wrote:');
  });

  it('turns a sent draft into a message of the Sent folder', () => {
    const when = new Date('2026-12-22T09:00:00Z');
    const sent = draftToMessage(
      { ...emptyDraft('me@x.co'), to: ['a@x.co'], subject: ' Hi ', body: '<p>Hello</p>' },
      'n1',
      'Me',
      when,
    );
    expect(sent).toMatchObject({ id: 'n1', folder: 'sent', fromEmail: 'me@x.co', subject: 'Hi', body: ['Hello'], unread: false });
    expect(sent.at).toBe(when.toISOString());
  });

  it('quotes the original under a reply', () => {
    const text = quoteMessage({ fromName: 'Ann', body: ['one', 'two'] }, '{name} wrote:');
    expect(text).toBe('Ann wrote:\n> one\n> two');
  });
});
