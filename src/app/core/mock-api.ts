import { Observable, delay, of } from 'rxjs';

export function mockResponse<T>(value: T, ms = 280): Observable<T> {
  return of(value).pipe(delay(ms));
}
