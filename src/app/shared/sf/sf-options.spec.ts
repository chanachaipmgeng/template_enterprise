import { sfHas, sfOption, sfPassThrough, sfPickOption, sfRest } from './sf-options';

describe('sf-options', () => {
  it('sfOption and sfPickOption prefer a set key, including false, empty string and null', () => {
    expect(sfOption({ a: false }, 'a', true)).toBe(false);
    expect(sfOption({ a: '' }, 'a', 'x')).toBe('');
    expect(sfOption({ a: null }, 'a', 'x')).toBeNull();
    expect(sfPickOption<{ a: boolean }, 'a'>({ a: false }, 'a', true)).toBe(false);
  });

  it('keeps the fallback for a missing key, an explicit undefined and a missing bag', () => {
    expect(sfOption({}, 'a', 1)).toBe(1);
    expect(sfOption({ a: undefined }, 'a', 1)).toBe(1);
    expect(sfOption(null, 'a', 1)).toBe(1);
    expect(sfPickOption<{ a: number }, 'a'>(undefined, 'a', 1)).toBe(1);
  });

  it('sfHas is true only for a defined own key', () => {
    expect(sfHas({ a: 0 }, 'a')).toBe(true);
    expect(sfHas({ a: undefined }, 'a')).toBe(false);
    expect(sfHas({}, 'toString')).toBe(false);
  });

  it('sfRest drops bound keys, undefined values and callbacks', () => {
    const rest = sfRest({ a: 1, b: 2, c: undefined, d: () => 1 } as Record<string, unknown>, ['b']);
    expect(rest).toEqual({ a: 1 });
  });

  it('sfPassThrough sets only the leftover keys on the control', () => {
    const calls: [object, boolean | undefined][] = [];
    const control = { setProperties: (props: object, mute?: boolean) => void calls.push([props, mute]) };
    sfPassThrough(control, { a: 1, bound: 2 }, ['bound']);
    expect(calls).toEqual([[{ a: 1 }, true]]);
    sfPassThrough(control, { bound: 2 }, ['bound']);
    sfPassThrough(undefined, { a: 1 }, []);
    sfPassThrough(control, null, []);
    expect(calls.length).toBe(1);
  });
});
