import { ChangeDetectionStrategy, Component, TemplateRef, computed, inject, input, output, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { BreadcrumbComponent, BreadcrumbModule } from '@syncfusion/ej2-angular-navigations';
import { BreadcrumbClickEventArgs, BreadcrumbItemModel, BreadcrumbModel } from '@syncfusion/ej2-navigations';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { bindUnboundSfOptions, sfOption } from '../sf-options';

export interface SfBreadcrumbItem {
  text: string;
  /** In-app URL. A click navigates with the Angular router. */
  route?: string;
  /** External or raw URL. Left to the browser when it is not an in-app path. */
  url?: string;
  iconCss?: string;
  disabled?: boolean;
  id?: string;
}

const BOUND = ['items', 'overflowMode', 'maxItems', 'separatorTemplate', 'activeItem', 'enableNavigation', 'url'] as const;

@Component({
  selector: 'app-sf-breadcrumb',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BreadcrumbModule, MotionWrapperComponent],
  template: `
    <app-motion-wrapper [config]="motion()" variant="none">
      <ejs-breadcrumb
        [items]="bound().items"
        [overflowMode]="bound().overflowMode"
        [maxItems]="bound().maxItems"
        [activeItem]="bound().activeItem"
        [enableNavigation]="bound().enableNavigation"
        [url]="bound().url"
        [separatorTemplate]="bound().separator"
        (itemClick)="onItemClick($event)"
      />
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: block; width: 100%; min-width: 0; }
    :host ::ng-deep app-motion-wrapper { height: auto; display: block; }
  `,
})
export class SfBreadcrumbComponent {
  private readonly router = inject(Router, { optional: true });
  readonly items = input<readonly SfBreadcrumbItem[]>([]);
  readonly overflowMode = input<'Hidden' | 'Collapsed' | 'Menu' | 'Wrap' | 'Scroll' | 'None'>('None');
  readonly maxItems = input(-1);
  readonly separator = input<string | TemplateRef<unknown>>('/');
  readonly activeItem = input('');
  readonly enableNavigation = input(true);
  readonly url = input('');
  readonly motion = input<MotionInput>('none');
  readonly options = input<Partial<BreadcrumbModel>>({});
  readonly itemClick = output<BreadcrumbClickEventArgs>();

  private readonly host = viewChild(BreadcrumbComponent);

  protected readonly bound = computed(() => {
    const options = this.options();
    return {
      items: options.items ?? this.menuItems(),
      overflowMode: sfOption(options, 'overflowMode', this.overflowMode()),
      maxItems: sfOption(options, 'maxItems', this.maxItems()),
      activeItem: sfOption(options, 'activeItem', this.activeItem()),
      enableNavigation: sfOption(options, 'enableNavigation', this.enableNavigation()),
      url: sfOption(options, 'url', this.url()),
      separator: sfOption(options, 'separatorTemplate', this.separator()),
    };
  });

  constructor() {
    bindUnboundSfOptions(this.host, this.options, BOUND);
  }

  protected onItemClick(args: BreadcrumbClickEventArgs): void {
    this.itemClick.emit(args);
    if (args.cancel || !this.router) return;
    const route = this.routeFor(args.item);
    if (!route) return;
    args.cancel = true;
    args.event?.preventDefault();
    void this.router.navigateByUrl(route);
  }

  private menuItems(): BreadcrumbItemModel[] {
    return this.items().map((item) => ({
      text: item.text,
      id: item.id ?? '',
      url: item.route ?? item.url ?? '',
      iconCss: item.iconCss,
      disabled: item.disabled ?? false,
    }));
  }

  private routeFor(item: BreadcrumbItemModel): string | null {
    const match = this.items().find((entry) => (item.id && entry.id === item.id) || entry.text === item.text);
    if (match?.route) return match.route;
    const url = item.url ?? '';
    if (url.startsWith('/') && !url.startsWith('//')) return url;
    return null;
  }
}
