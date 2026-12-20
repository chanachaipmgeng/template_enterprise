import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { skipGlobalErrorToast } from '../../core/http-context';
import { ListPage, ListQuery } from '../../core/list-query';
import { mockResponse } from '../../core/mock-api';
import { RECORD_SEED, RecordRow } from './data';

const RECORD_STATUSES = ['ร่าง', 'กำลังทำ', 'รอตรวจ', 'เสร็จ', 'ระงับ'] as const;

@Injectable({ providedIn: 'root' })
export class RecordsApi {
  private readonly http = inject(HttpClient);
  private mockRows: RecordRow[] = RECORD_SEED.map((row) => ({ ...row, history: [...row.history] }));

  list(query: ListQuery = {}): Observable<ListPage<RecordRow>> {
    if (environment.useMockApi) {
      return mockResponse(pageRecords(this.mockRows, query));
    }
    return this.http.get<ListPage<RecordRow>>(`${environment.apiUrl}/records`, {
      params: toParams(query),
      context: skipGlobalErrorToast(),
    });
  }

  matching(query: ListQuery = {}): Observable<RecordRow[]> {
    if (environment.useMockApi) {
      return mockResponse(filterRecords(this.mockRows, query).rows);
    }
    return this.http.get<RecordRow[]>(`${environment.apiUrl}/records/export`, {
      params: toParams({ ...query, page: 1, pageSize: 1000 }),
      context: skipGlobalErrorToast(),
    });
  }

  add(row: RecordRow): void {
    this.mockRows = [row, ...this.mockRows];
  }

  remove(id: string): void {
    this.mockRows = this.mockRows.filter((row) => row.id !== id);
  }
}

export function pageRecords(rows: readonly RecordRow[], query: ListQuery): ListPage<RecordRow> {
  const filtered = filterRecords(rows, query);
  const pageSize = Math.max(1, query.pageSize ?? 8);
  const page = Math.max(1, query.page ?? 1);
  const start = (page - 1) * pageSize;
  return {
    items: filtered.rows.slice(start, start + pageSize),
    total: filtered.rows.length,
    statusCounts: filtered.statusCounts,
  };
}

export function filterRecords(
  rows: readonly RecordRow[],
  query: ListQuery,
): { rows: RecordRow[]; statusCounts: Record<string, number> } {
  const search = (query.search ?? '').trim().toLowerCase();
  const searched = rows.filter((row) => {
    if (!search) return true;
    return `${row.code} ${row.title} ${row.owner}`.toLowerCase().includes(search);
  });
  const statusCounts: Record<string, number> = { ทั้งหมด: searched.length };
  for (const status of RECORD_STATUSES) {
    statusCounts[status] = searched.filter((row) => row.status === status).length;
  }
  const status = query.status && query.status !== 'ทั้งหมด' ? query.status : '';
  const matched = status ? searched.filter((row) => row.status === status) : [...searched];
  const sort = query.sort;
  const dir = query.sortDir === 'desc' ? -1 : 1;
  if (sort) {
    matched.sort((a, b) => compareValue(a, b, sort) * dir);
  }
  return { rows: matched, statusCounts };
}

function compareValue(a: RecordRow, b: RecordRow, field: string): number {
  const left = (a as unknown as Record<string, unknown>)[field];
  const right = (b as unknown as Record<string, unknown>)[field];
  if (typeof left === 'number' && typeof right === 'number') return left - right;
  return String(left ?? '').localeCompare(String(right ?? ''), 'th');
}

function toParams(query: ListQuery): HttpParams {
  let params = new HttpParams();
  if (query.page) params = params.set('page', String(query.page));
  if (query.pageSize) params = params.set('pageSize', String(query.pageSize));
  if (query.search) params = params.set('search', query.search);
  if (query.status && query.status !== 'ทั้งหมด') params = params.set('status', query.status);
  if (query.sort) params = params.set('sort', query.sort);
  if (query.sortDir) params = params.set('sortDir', query.sortDir);
  return params;
}
