import { formatFileSize } from './file-size';
import { formatRelativeTime } from './relative-time';

describe('file size and relative time', () => {
  it('formats byte sizes for Thai file lists', () => {
    expect(formatFileSize(184320)).toBe('180 KB');
    expect(formatFileSize(2480)).toBe('2.4 KB');
  });

  it('formats recent timestamps in Thai', () => {
    const now = Date.parse('2026-12-20T12:00:00');
    expect(formatRelativeTime('2026-12-20T11:50:00', 'th', now)).toContain('นาที');
  });
});
