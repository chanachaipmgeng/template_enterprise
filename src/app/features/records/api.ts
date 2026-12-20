import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { mockResponse } from '../../core/mock-api';
import { RECORD_SEED, RecordRow } from './data';

@Injectable({ providedIn: 'root' })
export class RecordsApi {
  private readonly http = inject(HttpClient);

  list(): Observable<RecordRow[]> {
    if (environment.useMockApi) {
      return mockResponse(RECORD_SEED);
    }
    return this.http.get<RecordRow[]>(`${environment.apiUrl}/records`);
  }
}
