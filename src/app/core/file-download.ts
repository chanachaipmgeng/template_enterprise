import { Observable } from 'rxjs';
import { t } from './i18n';
import { ShellNotice } from './shell-notice';

export interface CsvColumn {
  field: string;
  headerText: string;
}

export function saveBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function downloadBlob(blob$: Observable<Blob>, fileName: string, notice?: ShellNotice): void {
  blob$.subscribe({
    next: (blob) => {
      saveBlob(blob, fileName);
      notice?.success(t('downloadDone'));
    },
    error: () => {
      notice?.error(t('downloadFail'));
    },
  });
}

export function exportCsv<T extends object>(
  rows: readonly T[],
  columns: readonly CsvColumn[],
  fileName: string,
): void {
  const header = columns.map((col) => escapeCsv(col.headerText)).join(',');
  const body = rows.map((row) =>
    columns
      .map((col) => escapeCsv(formatCsvValue((row as Record<string, unknown>)[col.field])))
      .join(','),
  );
  const csv = `\uFEFF${[header, ...body].join('\r\n')}`;
  saveBlob(new Blob([csv], { type: 'text/csv;charset=utf-8' }), fileName.endsWith('.csv') ? fileName : `${fileName}.csv`);
}

function formatCsvValue(value: unknown): string {
  if (value == null) return '';
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  return String(value);
}

function escapeCsv(value: string): string {
  if (/[",\r\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}
