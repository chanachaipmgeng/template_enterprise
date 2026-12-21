import { ChangeDetectionStrategy, Component, input, model, output } from '@angular/core';
import { BreadcrumbItem } from '../../breadcrumb/breadcrumb';
import { SfSwitchComponent } from '../../../sf/sf-switch/sf-switch';
import { HeaderActionsComponent } from '../header-actions';
import { HeaderCrumbsComponent } from '../header-crumbs';
import { HeaderAction, HeaderActionEvent } from '../header-model';

/** Breadcrumb for the item's place in a hierarchy, a status switch below it, and review/run actions. */
@Component({
  selector: 'app-header-crumb-status',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HeaderActionsComponent, HeaderCrumbsComponent, SfSwitchComponent],
  template: `
    <header class="ui-header-bar">
      <app-header-crumbs [items]="crumbs()" />
      <div class="ui-header-row">
        <div class="ui-header-group">
          <app-sf-switch
            [checked]="active()"
            [ariaLabel]="switchLabel()"
            (checkedChange)="active.set($event)"
          />
          <span class="hcs-state" [class.is-on]="active()">{{ active() ? activeLabel() : inactiveLabel() }}</span>
        </div>
        <app-header-actions [actions]="actions()" (action)="action.emit($event)" />
      </div>
    </header>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .hcs-state { color: var(--muted); font-size: var(--text-md); font-weight: 600; }
    .hcs-state.is-on { color: var(--ink); }
  `,
})
export class HeaderCrumbStatusComponent {
  readonly crumbs = input<readonly BreadcrumbItem[]>([]);
  /** True when the item is in its live state. */
  readonly active = model(false);
  readonly activeLabel = input('เผยแพร่แล้ว');
  readonly inactiveLabel = input('ฉบับร่าง');
  readonly switchLabel = input('สลับสถานะ');
  readonly actions = input<readonly HeaderAction[]>([]);
  readonly action = output<HeaderActionEvent>();
}