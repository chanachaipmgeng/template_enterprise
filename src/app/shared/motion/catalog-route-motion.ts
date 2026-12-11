import { Directive, ElementRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationCancel, NavigationEnd, NavigationError, NavigationStart, Router } from '@angular/router';
import { prefersReducedMotion } from './count-up';

const CATALOG_ROUTE_CLASS = 'is-catalog-route-nav';

let catalogRouteSerial = 0;
const catalogRouteToken = new Map<number, number>();

function isCatalogPath(url: string): boolean {
  const path = url.split('?')[0].split('#')[0];
  return path === '/catalog' || path.startsWith('/catalog/');
}

/**
 * Marks catalog-to-catalog navigations before the view-transition snapshots,
 * so only the demo pane runs routeEnter / routeLeave. The shell frame stays put.
 * `navigationId` keeps a superseded transition from clearing a newer one.
 */
export function beginCatalogRouteMotion(navigationId: number, fromUrl: string, toUrl: string): void {
  const mine = ++catalogRouteSerial;
  catalogRouteToken.set(navigationId, mine);
  const stay = !prefersReducedMotion() && isCatalogPath(fromUrl) && isCatalogPath(toUrl);
  document.documentElement.classList.toggle(CATALOG_ROUTE_CLASS, stay);
}

/** Drops the catalog route mark after this navigation's view transition finishes. */
export function endCatalogRouteMotion(navigationId: number): void {
  const mine = catalogRouteToken.get(navigationId);
  catalogRouteToken.delete(navigationId);
  if (mine == null || mine !== catalogRouteSerial) return;
  document.documentElement.classList.remove(CATALOG_ROUTE_CLASS);
}

/**
 * Enter/leave for the catalog outlet. View transitions slide the pane on
 * `::view-transition-*`. Browsers without that API replay routeEnter here,
 * then settle so Syncfusion is not left under a transformed ancestor.
 */
@Directive({
  selector: '[appCatalogRouteMotion]',
  host: { class: 'catalog-route-stage' },
})
export class CatalogRouteMotionDirective {
  private readonly router = inject(Router);
  private readonly el = inject(ElementRef<HTMLElement>);
  private readonly supportsViewTransition =
    typeof document !== 'undefined' && typeof document.startViewTransition === 'function';

  constructor() {
    this.router.events.pipe(takeUntilDestroyed()).subscribe((event) => {
      if (event instanceof NavigationStart) {
        beginCatalogRouteMotion(event.id, this.router.url, event.url);
        return;
      }
      if (event instanceof NavigationCancel || event instanceof NavigationError) {
        endCatalogRouteMotion(event.id);
        return;
      }
      if (!(event instanceof NavigationEnd) || !isCatalogPath(event.urlAfterRedirects)) return;
      const navigationId = event.id;
      window.setTimeout(() => endCatalogRouteMotion(navigationId), 700);
      if (prefersReducedMotion() || this.supportsViewTransition) return;
      this.playEnter();
    });
  }

  private playEnter(): void {
    const node = this.el.nativeElement;
    node.classList.remove('is-route-enter', 'is-settled');
    void node.getBoundingClientRect();
    node.classList.add('is-route-enter');
    const finish = (event: AnimationEvent) => {
      if (event.target !== node || event.animationName !== 'routeEnter') return;
      node.removeEventListener('animationend', finish);
      node.classList.add('is-settled');
    };
    node.addEventListener('animationend', finish);
  }
}
