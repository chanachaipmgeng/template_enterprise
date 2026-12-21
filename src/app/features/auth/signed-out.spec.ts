import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { SIGNED_OUT_SECONDS, SignedOutPage } from './signed-out';

describe('SignedOutPage', () => {
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('counts down and then goes to login', async () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const fixture = TestBed.createComponent(SignedOutPage);
    fixture.detectChanges();
    const strong = () => (fixture.nativeElement as HTMLElement).querySelector('.so-count strong')?.textContent?.trim();
    expect(strong()).toBe(String(SIGNED_OUT_SECONDS));

    await vi.advanceTimersByTimeAsync(2000);
    fixture.detectChanges();
    expect(strong()).toBe(String(SIGNED_OUT_SECONDS - 2));
    expect(navigate).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(3000);
    expect(navigate).toHaveBeenCalledWith('/login');
    expect(navigate).toHaveBeenCalledTimes(1);
  });

  it('stops the countdown when the page is left', async () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const fixture = TestBed.createComponent(SignedOutPage);
    fixture.detectChanges();
    fixture.destroy();
    await vi.advanceTimersByTimeAsync(SIGNED_OUT_SECONDS * 1000 + 1000);
    expect(navigate).not.toHaveBeenCalled();
  });
});
