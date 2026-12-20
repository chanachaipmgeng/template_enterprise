import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { httpInterceptor } from './http.interceptor';
import { skipGlobalErrorToast } from './http-context';
import { ShellNotice } from './shell-notice';
import { HttpClient } from '@angular/common/http';

describe('httpInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let notice: ShellNotice;
  let errors: string[];

  beforeEach(() => {
    sessionStorage.clear();
    errors = [];
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(withInterceptors([httpInterceptor])), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    notice = TestBed.inject(ShellNotice);
    notice.bind((payload) => {
      if (payload.type === 'error') errors.push(payload.text);
    });
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('toasts request errors by default', () => {
    http.get('/api/home').subscribe({ error: () => undefined });
    httpMock.expectOne('/api/home').flush('nope', { status: 500, statusText: 'Server Error' });
    expect(errors.length).toBe(1);
  });

  it('skips the global toast when the request asks for it', () => {
    http.get('/api/records', { context: skipGlobalErrorToast() }).subscribe({ error: () => undefined });
    httpMock.expectOne('/api/records').flush('nope', { status: 500, statusText: 'Server Error' });
    expect(errors).toEqual([]);
  });

  it('retries a transient GET and then succeeds', async () => {
    vi.useFakeTimers();
    const received: unknown[] = [];
    http.get('/api/home').subscribe({ next: (value) => received.push(value) });
    httpMock.expectOne('/api/home').flush('busy', { status: 503, statusText: 'Unavailable' });
    await vi.advanceTimersByTimeAsync(300);
    httpMock.expectOne('/api/home').flush({ ok: true });
    expect(received).toEqual([{ ok: true }]);
    expect(errors).toEqual([]);
    vi.useRealTimers();
  });
});
