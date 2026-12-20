import { Pipe, PipeTransform } from '@angular/core';

const THAI_MONTH_SHORT = [
  'ม.ค.',
  'ก.พ.',
  'มี.ค.',
  'เม.ย.',
  'พ.ค.',
  'มิ.ย.',
  'ก.ค.',
  'ส.ค.',
  'ก.ย.',
  'ต.ค.',
  'พ.ย.',
  'ธ.ค.',
];

/** Gregorian calendar with Thai labels (th-TH-u-ca-gregory). */
export function parseDate(raw: string | Date | null | undefined): Date | null {
  if (!raw) return null;
  if (raw instanceof Date) return Number.isNaN(raw.getTime()) ? null : raw;
  const trimmed = String(raw).trim();
  const isoDateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (isoDateOnly) {
    const year = Number(isoDateOnly[1]);
    const month = Number(isoDateOnly[2]);
    const day = Number(isoDateOnly[3]);
    const localDate = new Date(year, month - 1, day);
    return Number.isNaN(localDate.getTime()) ? null : localDate;
  }
  const parsed = new Date(trimmed);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

/** 23/11/2026 23:00 น. */
export function formatDateTime(raw: string | Date | null | undefined, withUnit = true): string {
  if (typeof raw === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.trim())) {
    return formatDateOnly(raw);
  }
  const date = parseDate(raw);
  if (!date) return '—';
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${day}/${month}/${year} ${hours}:${minutes}${withUnit ? ' น.' : ''}`;
}

/** 23 พ.ย. 2026 */
export function formatThaiDate(raw: string | Date | null | undefined, includeTime = false): string {
  const date = parseDate(raw);
  if (!date) return '—';
  const day = date.getDate();
  const month = THAI_MONTH_SHORT[date.getMonth()] ?? '';
  const year = date.getFullYear();
  if (!includeTime) return `${day} ${month} ${year}`;
  if (typeof raw === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.trim())) {
    return `${day} ${month} ${year}`;
  }
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${day} ${month} ${year} ${hours}:${minutes} น.`;
}

/** 23/11/2026 */
export function formatDateOnly(raw: string | Date | null | undefined): string {
  const date = parseDate(raw);
  if (!date) return '—';
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

@Pipe({ name: 'dateTime' })
export class DateTimePipe implements PipeTransform {
  transform(value: string | Date | null | undefined, withUnit = true): string {
    return formatDateTime(value, withUnit);
  }
}

@Pipe({ name: 'dateThai' })
export class DateThaiPipe implements PipeTransform {
  transform(value: string | Date | null | undefined, includeTime = false): string {
    return formatThaiDate(value, includeTime);
  }
}
