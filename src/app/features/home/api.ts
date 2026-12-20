import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { skipGlobalErrorToast } from '../../core/http-context';
import { mockResponse } from '../../core/mock-api';
import { HomeActivity, HomeChartPoint, HOME_SEED } from './data';

export interface HomeSnapshot {
  openCount: number;
  doneCount: number;
  reviewCount: number;
  teamCount: number;
  activities: HomeActivity[];
  chart: HomeChartPoint[];
  today: { title: string; owner: string; status: string }[];
}

@Injectable({ providedIn: 'root' })
export class HomeApi {
  private readonly http = inject(HttpClient);

  load(): Observable<HomeSnapshot> {
    if (environment.useMockApi) {
      return mockResponse(HOME_SEED);
    }
    return this.http.get<HomeSnapshot>(`${environment.apiUrl}/home`, { context: skipGlobalErrorToast() });
  }
}
