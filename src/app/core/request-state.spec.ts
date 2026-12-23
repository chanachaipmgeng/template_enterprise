import { of, throwError } from 'rxjs';
import { RequestState } from './request-state';

describe('RequestState', () => {
  it('marks a snapshot loaded after the feature applies it', () => {
    const state = new RequestState();
    let seen = '';
    state.run(of('ok'), 'failed', (value) => {
      seen = value;
    });
    expect(seen).toBe('ok');
    expect(state.loaded()).toBe(true);
    expect(state.loading()).toBe(false);
    expect(state.error()).toBe('');
  });

  it('records the error text without marking loaded', () => {
    const state = new RequestState();
    state.run(throwError(() => new Error('no')), 'failed', () => undefined);
    expect(state.loaded()).toBe(false);
    expect(state.loading()).toBe(false);
    expect(state.error()).toBe('failed');
  });
});
