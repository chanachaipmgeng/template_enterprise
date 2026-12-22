import { toggleId } from './set-model';

describe('toggleId', () => {
  it('adds a missing id at the end', () => {
    expect(toggleId(['a', 'b'], 'c')).toEqual(['a', 'b', 'c']);
  });

  it('removes a present id and keeps the order of the rest', () => {
    expect(toggleId(['a', 'b', 'c'], 'b')).toEqual(['a', 'c']);
  });

  it('never changes the input', () => {
    const ids = ['a'];
    toggleId(ids, 'b');
    expect(ids).toEqual(['a']);
  });
});
