import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, retry, throwError, timer } from 'rxjs';
import { SKIP_GLOBAL_ERROR_TOAST } from './http-context';
import { PreferencesService } from './preferences';
import { safeReturnUrl } from './return-url';
import { SessionService } from './session';
import { ShellNotice } from './shell-notice';

export const httpInterceptor: HttpInterceptorFn = (req, next) => {
  const session = inject(SessionService);
  const notice = inject(ShellNotice);
  const prefs = inject(PreferencesService);
  const router = inject(Router);
  const token = session.token();
  const authed = token
    ? req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`,
          'X-Org-Client': 'enterprise-shell',
        },
      })
    : req;

  return next(authed).pipe(
    retry({
      count: 2,
      delay: (error: unknown, retryCount: number) => {
        if (!shouldRetryGet(req.method, error)) {
          return throwError(() => error);
        }
        return timer(300 * retryCount);
      },
    }),
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse) {
        if (error.status === 401) {
          session.signOut();
          const returnUrl = safeReturnUrl(router.url);
          void router.navigate(['/login'], { queryParams: { returnUrl } });
        } else if (prefs.noticesEnabled() && !req.context.get(SKIP_GLOBAL_ERROR_TOAST)) {
          notice.error(httpErrorText(error));
        }
      }
      return throwError(() => error);
    }),
  );
};

function shouldRetryGet(method: string, error: unknown): boolean {
  if (method !== 'GET' || !(error instanceof HttpErrorResponse)) return false;
  return error.status === 0 || error.status === 408 || error.status === 429 || error.status === 502 || error.status === 503 || error.status === 504;
}

function httpErrorText(error: HttpErrorResponse): string {
  if (error.status === 0) return 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้';
  if (error.status === 403) return 'ไม่มีสิทธิ์ทำรายการนี้';
  if (error.status === 404) return 'ไม่พบข้อมูลที่ขอ';
  if (error.status >= 500) return 'เซิร์ฟเวอร์ขัดข้อง ลองใหม่ภายหลัง';
  return 'คำขอล้มเหลว';
}
