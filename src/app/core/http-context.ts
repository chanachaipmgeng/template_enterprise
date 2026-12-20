import { HttpContext, HttpContextToken } from '@angular/common/http';

/** When true, the global interceptor leaves error toasts to the caller. */
export const SKIP_GLOBAL_ERROR_TOAST = new HttpContextToken<boolean>(() => false);

export function skipGlobalErrorToast(): HttpContext {
  return new HttpContext().set(SKIP_GLOBAL_ERROR_TOAST, true);
}
