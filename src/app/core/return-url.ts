const DEFAULT_RETURN_URL = '/home';

/** Keep post-login redirects inside this app. Reject protocol-relative and login loops. */
export function safeReturnUrl(raw: string | null | undefined): string {
  if (!raw) return DEFAULT_RETURN_URL;
  const value = raw.trim();
  if (!value.startsWith('/') || value.startsWith('//') || value.startsWith('/login') || value.startsWith('/locked') || value.startsWith('/signed-out')) {
    return DEFAULT_RETURN_URL;
  }
  return value;
}
