import { Observable, delay, of, throwError } from 'rxjs';

export function mockResponse<T>(value: T, ms = 280): Observable<T> {
  return of(value).pipe(delay(ms));
}

export function mockError(message: string, ms = 180): Observable<never> {
  return throwError(() => new Error(message)).pipe(delay(ms));
}
