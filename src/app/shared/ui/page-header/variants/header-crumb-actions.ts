import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { BreadcrumbItem } from '../../breadcrumb/breadcrumb';
import { HeaderActionsComponent } from '../header-actions';
import { HeaderCrumbsComponent } from '../header-crumbs';
import { HeaderAction, HeaderActionEvent } from '../header-model';

/** Breadcrumb with resource actions on top, then a title with its own button. */
@Component({
  selector: 'app-header-crumb-actions',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HeaderActionsComponent, HeaderCrumbsComponent],
  template: `
    <header class="ui-header-bar">
      <div class="ui-header-row">
        <app-header-crumbs [items]="crumbs()" />
        <app-header-actions [actions]="actions()" (action)="action.emit($event)" />
      </div>
      <div class="ui-header-row">
        <h2 class="ui-header-title">{{ title() }}</h2>
        <app-header-actions [actions]="titleActions()" (action)="action.emit($event)" />
      </div>
    </header>
  `,
  styles: `:host { display: block; min-width: 0; }`,
})
export class HeaderCrumbActionsComponent {
  readonly crumbs = input<readonly BreadcrumbItem[]>([]);
  /** Documentation, feedback and help buttons beside the breadcrumb. */
  readonly actions = input<readonly HeaderAction[]>([]);
  readonly title = input('');
  /** Button or buttons to the right of the title. */
  readonly titleActions = input<readonly HeaderAction[]>([]);
  readonly action = output<HeaderActionEvent>();
}