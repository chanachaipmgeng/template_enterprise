import { signal } from '@angular/core';
import type { Observable } from 'rxjs';

/** Loading, error, and loaded flags for a snapshot page. The feature still owns the data. */
export class RequestState {
  readonly loading = signal(false);
  readonly error = signal('');
  readonly loaded = signal(false);

  run<T>(source: Observable<T>, errorText: string, apply: (value: T) => void): void {
    this.loading.set(true);
    this.error.set('');
    source.subscribe({
      next: (value) => {
        apply(value);
        this.loaded.set(true);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(errorText);
        this.loading.set(false);
      },
    });
  }
}
