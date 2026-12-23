import {
  composeIssues,
  folderCount,
  matchesQuery,
  patchMessage,
  unreadCount,
  urgentCount,
  visibleMessages,
  type InboxMessage,
} from './inbox-model';

const rows: InboxMessage[] = [
  {
    id: 'a',
    folder: 'inbox',
    from: 'วิภา',
    email: 'wipa@company.co.th',
    subject: 'ใบลา',
    preview: 'ช่วยตรวจ',
    body: 'ส่งใบลาแล้ว',
    at: '2026-12-23T01:00:00.000Z',
    unread: true,
    starred: false,
    flag: 'urgent',
    replies: [],
  },
  {
    id: 'b',
    folder: 'inbox',
    from: 'นภา',
    email: 'napa@company.co.th',
    subject: 'OT',
    preview: 'วันเสาร์',
    body: 'ขอทำ OT',
    at: '2026-12-23T02:00:00.000Z',
    unread: false,
    starred: true,
    flag: 'pending',
    replies: [],
  },
  {
    id: 'c',
    folder: 'sent',
    from: 'คุณ',
    email: 'me@company.co.th',
    subject: 'ตารางกะ',
    preview: 'ส่งแล้ว',
    body: 'ตารางกะเดือนนี้',
    at: '2026-12-22T02:00:00.000Z',
    unread: false,
    starred: true,
    replies: [],
  },
  {
    id: 'd',
    folder: 'archive',
    from: 'ปรียา',
    email: 'preeya@company.co.th',
    subject: 'ปิดเคส',
    preview: 'ซ่อมแล้ว',
    body: 'เก็บเข้าคลัง',
    at: '2026-12-20T02:00:00.000Z',
    unread: false,
    starred: true,
    replies: [],
  },
];

describe('inbox-model', () => {
  it('lists a folder and keeps archived stars out of the starred tab', () => {
    expect(visibleMessages(rows, 'inbox', '', false).map((row) => row.id)).toEqual(['a', 'b']);
    expect(visibleMessages(rows, 'starred', '', false).map((row) => row.id)).toEqual(['b', 'c']);
    expect(visibleMessages(rows, 'sent', '', false).map((row) => row.id)).toEqual(['c']);
    expect(visibleMessages(rows, 'archive', '', false).map((row) => row.id)).toEqual(['d']);
  });

  it('filters by unread and by a search that ignores case', () => {
    expect(visibleMessages(rows, 'inbox', '', true).map((row) => row.id)).toEqual(['a']);
    expect(visibleMessages(rows, 'inbox', 'OT', false).map((row) => row.id)).toEqual(['b']);
    expect(matchesQuery(rows[0]!, 'WIPA')).toBe(true);
    expect(matchesQuery(rows[0]!, 'ไม่มี')).toBe(false);
  });

  it('counts unread inbox mail and the size of the other tabs', () => {
    expect(folderCount(rows, 'inbox')).toBe(1);
    expect(folderCount(rows, 'starred')).toBe(2);
    expect(folderCount(rows, 'sent')).toBe(1);
    expect(unreadCount(rows)).toBe(1);
    expect(urgentCount(rows)).toBe(1);
  });

  it('names the empty compose fields and patches one message', () => {
    expect(composeIssues({ to: ' ', subject: '', body: 'สวัสดี' })).toEqual(['to', 'subject']);
    expect(composeIssues({ to: 'a@b.co', subject: 'หัวข้อ', body: 'ข้อความ' })).toEqual([]);
    expect(patchMessage(rows, 'a', { unread: false })[0]?.unread).toBe(false);
    expect(patchMessage(rows, 'a', { unread: false })[1]?.unread).toBe(false);
  });
});
