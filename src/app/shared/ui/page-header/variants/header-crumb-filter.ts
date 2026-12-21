import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { BreadcrumbItem } from '../../breadcrumb/breadcrumb';
import { HeaderActionsComponent } from '../header-actions';
import { HeaderCrumbsComponent } from '../header-crumbs';
import { HeaderAction, HeaderActionEvent } from '../header-model';

/** One row: breadcrumb with filter controls beside it, create and option menus on the right. */
@Component({
  selector: 'app-header-crumb-filter',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HeaderActionsComponent, HeaderCrumbsComponent],
  template: `
    <header class="ui-header-bar">
      <div class="ui-header-row">
        <div class="ui-header-group hcf-lead">
          <app-header-crumbs [items]="crumbs()" />
          <app-header-actions [actions]="filters()" (action)="action.emit($event)" />
        </div>
        <app-header-actions [actions]="actions()" (action)="action.emit($event)" />
      </div>
    </header>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .hcf-lead { flex: 1 1 20rem; gap: var(--space-3); }
  `,
})
export class HeaderCrumbFilterComponent {
  readonly crumbs = input<readonly BreadcrumbItem[]>([]);
  /** Filter button or menu shown right after the breadcrumb. */
  readonly filters = input<readonly HeaderAction[]>([]);
  /** Create button (often `split`) and option menus on the right. */
  readonly actions = input<readonly HeaderAction[]>([]);
  readonly action = output<HeaderActionEvent>();
}