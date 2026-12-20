import { Pipe, PipeTransform } from '@angular/core';
import { localeSignal, type Locale } from '../../core/i18n';
import { parseDate } from './date-format';

export function formatRelativeTime(
  raw: string | Date | null | undefined,
  locale: Locale = localeSignal(),
  now = Date.now(),
): string {
  const date = parseDate(raw);
  if (!date) return '—';
  const delta = date.getTime() - now;
  const abs = Math.abs(delta);
  const minute = 60_000;
  const hour = 60 * minute;
  const day = 24 * hour;
  const rtf = new Intl.RelativeTimeFormat(locale === 'en' ? 'en' : 'th', { numeric: 'auto' });
  if (abs < minute) return rtf.format(Math.round(delta / 1000), 'second');
  if (abs < hour) return rtf.format(Math.round(delta / minute), 'minute');
  if (abs < day) return rtf.format(Math.round(delta / hour), 'hour');
  if (abs < 7 * day) return rtf.format(Math.round(delta / day), 'day');
  return rtf.format(Math.round(delta / (7 * day)), 'week');
}

@Pipe({ name: 'relativeTime', pure: false })
export class RelativeTimePipe implements PipeTransform {
  transform(value: string | Date | null | undefined): string {
    localeSignal();
    return formatRelativeTime(value);
  }
}
