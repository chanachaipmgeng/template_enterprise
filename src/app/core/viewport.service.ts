import { Injectable, computed, signal, inject, DestroyRef } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ViewportService {
  private readonly destroyRef = inject(DestroyRef);

  readonly isMobile = signal(false);
  readonly isTablet = signal(false);
  readonly isDesktop = signal(true);

  readonly frozenColumns = computed(() => {
    if (this.isMobile()) return 0;
    if (this.isTablet()) return 1;
    return 2;
  });

  constructor() {
    if (typeof window === 'undefined') return;

    const mobileQuery = window.matchMedia('(max-width: 640px)');
    const tabletQuery = window.matchMedia('(min-width: 641px) and (max-width: 1024px)');

    const update = () => {
      this.isMobile.set(mobileQuery.matches);
      this.isTablet.set(tabletQuery.matches);
      this.isDesktop.set(!mobileQuery.matches && !tabletQuery.matches);
    };

    update();
    const handler = () => update();
    mobileQuery.addEventListener('change', handler);
    tabletQuery.addEventListener('change', handler);
    this.destroyRef.onDestroy(() => {
      mobileQuery.removeEventListener('change', handler);
      tabletQuery.removeEventListener('change', handler);
    });
  }
}
