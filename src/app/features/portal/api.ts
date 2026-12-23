import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { skipGlobalErrorToast } from '../../core/http-context';
import { mockResponse } from '../../core/mock-api';
import { PORTAL_SEED, type PortalSnapshot } from './portal.data';

@Injectable({ providedIn: 'root' })
export class PortalApi {
  private readonly http = inject(HttpClient);

  /** The page shows its own loading and error states, so the global error toast stays off. */
  load(): Observable<PortalSnapshot> {
    if (environment.useMockApi) {
      return mockResponse(PORTAL_SEED);
    }
    return this.http.get<PortalSnapshot>(`${environment.apiUrl}/portal`, { context: skipGlobalErrorToast() });
  }
}
