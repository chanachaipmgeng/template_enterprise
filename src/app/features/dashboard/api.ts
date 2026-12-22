import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { skipGlobalErrorToast } from '../../core/http-context';
import { mockResponse } from '../../core/mock-api';
import { BUDGET_SEED, type BudgetSnapshot } from './dashboard.data';

@Injectable({ providedIn: 'root' })
export class DashboardApi {
  private readonly http = inject(HttpClient);

  /** The page shows its own loading and error states, so the global error toast stays off. */
  load(): Observable<BudgetSnapshot> {
    if (environment.useMockApi) {
      return mockResponse(BUDGET_SEED);
    }
    return this.http.get<BudgetSnapshot>(`${environment.apiUrl}/dashboard/budget`, { context: skipGlobalErrorToast() });
  }
}
