import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { BreadcrumbItem } from '../../breadcrumb/breadcrumb';
import { HeaderCrumbsComponent } from '../header-crumbs';
import { HeaderTab } from '../header-model';
import { HeaderTabsComponent } from '../header-tabs';

/** Title, the breadcrumb that places it, and tabs for the sections of the page. */
@Component({
  selector: 'app-header-crumb-tabs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HeaderCrumbsComponent, HeaderTabsComponent],
  template: `
    <header class="ui-header-bar">
      <div class="hct-head">
        <h2 class="ui-header-title">{{ title() }}</h2>
        <app-header-crumbs [items]="crumbs()" />
      </div>
      <app-header-tabs [tabs]="tabs()" [(value)]="tab" />
    </header>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .hct-head { display: grid; gap: var(--space-1-5); min-width: 0; }
  `,
})
export class HeaderCrumbTabsComponent {
  readonly title = input('');
  readonly crumbs = input<readonly BreadcrumbItem[]>([]);
  readonly tabs = input<readonly HeaderTab[]>([]);
  readonly tab = model('');
}