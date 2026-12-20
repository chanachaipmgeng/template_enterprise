export type SortDir = 'asc' | 'desc';

export interface ListQuery {
  search?: string;
  status?: string;
  page?: number;
  pageSize?: number;
  sort?: string;
  sortDir?: SortDir;
}

export interface ListPage<T> {
  items: T[];
  total: number;
  statusCounts?: Record<string, number>;
}
