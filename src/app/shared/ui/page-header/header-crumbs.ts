import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';
import { SfBreadcrumbComponent, type SfBreadcrumbItem } from '../../sf/sf-breadcrumb/sf-breadcrumb';
import type { BreadcrumbItem } from '../breadcrumb/breadcrumb';

/**
 * Breadcrumb trail with a home icon in front.
 * Takes the same `BreadcrumbItem[]` as `app-breadcrumb`; items with a `route` navigate with the router.
 * Leave `route` off the last item so it reads as the current page.
 */
@Component({
  selector: 'app-header-crumbs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfBreadcrumbComponent],
  template: `
    <nav class="hc" [class.hc--home]="home()" [attr.aria-label]="label()">
      <app-sf-breadcrumb [items]="sfItems()" />
    </nav>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .hc { min-width: 0; font-size: var(--text-sm); }
    /* The home item shows its icon only; the text stays for screen readers. */
    .hc--home ::ng-deep .e-breadcrumb-item:first-child .e-anchor-wrap { font-size: 0; }
    .hc--home ::ng-deep .e-breadcrumb-item:first-child .e-breadcrumb-icon { font-size: var(--text-lg); }
  `,
})
export class HeaderCrumbsComponent {
  readonly items = input<readonly BreadcrumbItem[]>([]);
  /** Prepend a home icon item that links to `homeRoute`. */
  readonly home = input(true);
  readonly homeRoute = input('/');

  protected readonly label = computed(() => {
    localeSignal();
    return t('headerCrumbs');
  });

  protected readonly sfItems = computed<SfBreadcrumbItem[]>(() => {
    localeSignal();
    const trail: SfBreadcrumbItem[] = this.items().map((item, index) => ({
      id: `crumb-${index}`,
      text: item.label,
      route: item.route,
    }));
    if (this.home()) {
      trail.unshift({ id: 'crumb-home', text: t('headerHome'), iconCss: 'e-icons e-home', route: this.homeRoute() });
    }
    return trail;
  });
}
