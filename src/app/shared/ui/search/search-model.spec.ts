import {
  filterSearch,
  groupSearch,
  highlightParts,
  pushHistory,
  removeHistory,
  type SearchItem,
} from './search-model';

const ITEMS: SearchItem[] = [
  { id: '1', label: 'Grid', subtitle: 'ตารางข้อมูล', group: 'components', tags: ['components'] },
  { id: '2', label: 'Gridlines guide', group: 'pages', tags: ['pages'] },
  { id: '3', label: 'สมชาย ทองคำ', subtitle: 'ฝ่ายขาย', group: 'people', tags: ['people'] },
  { id: '4', label: 'Calendar', subtitle: 'Shows a grid of dates', group: 'components', tags: ['components'] },
];

describe('filterSearch', () => {
  it('matches every word and ranks label prefixes first', () => {
    expect(filterSearch(ITEMS, 'grid').map((item) => item.id)).toEqual(['1', '2', '4']);
  });

  it('is case-insensitive and matches Thai text', () => {
    expect(filterSearch(ITEMS, 'สมชาย').map((item) => item.id)).toEqual(['3']);
    expect(filterSearch(ITEMS, 'CALENDAR').map((item) => item.id)).toEqual(['4']);
  });

  it('requires all words', () => {
    expect(filterSearch(ITEMS, 'grid dates').map((item) => item.id)).toEqual(['4']);
    expect(filterSearch(ITEMS, 'grid zzz')).toEqual([]);
  });

  it('narrows by chip and ignores the all chip', () => {
    expect(filterSearch(ITEMS, 'grid', { chip: 'pages' }).map((item) => item.id)).toEqual(['2']);
    expect(filterSearch(ITEMS, 'grid', { chip: 'all' })).toHaveLength(3);
  });

  it('returns everything for an empty query and honors limit', () => {
    expect(filterSearch(ITEMS, '')).toHaveLength(4);
    expect(filterSearch(ITEMS, '', { limit: 2 })).toHaveLength(2);
  });
});

describe('groupSearch', () => {
  it('keeps first-appearance group order and numbers entries in display order', () => {
    const { blocks, flat } = groupSearch(ITEMS);
    expect(blocks.map((block) => block.group)).toEqual(['components', 'pages', 'people']);
    expect(flat.map((item) => item.id)).toEqual(['1', '4', '2', '3']);
    expect(blocks[0].entries.map((entry) => entry.index)).toEqual([0, 1]);
    expect(blocks[2].entries[0].index).toBe(3);
  });

  it('puts ungrouped items under an empty heading', () => {
    expect(groupSearch([{ id: 'x', label: 'x' }]).blocks[0].group).toBe('');
  });
});

describe('highlightParts', () => {
  it('marks matched spans', () => {
    expect(highlightParts('Gridlines', 'grid')).toEqual([
      { text: 'Grid', hit: true },
      { text: 'lines', hit: false },
    ]);
  });

  it('merges several words and keeps plain text between them', () => {
    const parts = highlightParts('big grid view', 'grid big');
    expect(parts.filter((part) => part.hit).map((part) => part.text)).toEqual(['big', 'grid']);
    expect(parts.map((part) => part.text).join('')).toBe('big grid view');
  });

  it('handles Thai and empty queries', () => {
    expect(highlightParts('สมชาย ทองคำ', 'ทอง')).toEqual([
      { text: 'สมชาย ', hit: false },
      { text: 'ทอง', hit: true },
      { text: 'คำ', hit: false },
    ]);
    expect(highlightParts('abc', '')).toEqual([{ text: 'abc', hit: false }]);
    expect(highlightParts('abc', 'zzz')).toEqual([{ text: 'abc', hit: false }]);
  });
});

describe('history helpers', () => {
  it('adds newest first, dedupes ignoring case and caps the list', () => {
    let list: string[] = [];
    for (const q of ['a', 'b', 'c', 'A', 'd']) list = pushHistory(list, q, 3);
    expect(list).toEqual(['d', 'A', 'c']);
  });

  it('ignores blank queries', () => {
    expect(pushHistory(['a'], '   ')).toEqual(['a']);
  });

  it('removes one entry', () => {
    expect(removeHistory(['a', 'B', 'c'], 'b')).toEqual(['a', 'c']);
  });
});
