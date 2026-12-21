import { ChangeDetectionStrategy, Component, input, model, output } from '@angular/core';
import { HeaderActionsComponent } from '../header-actions';
import { HeaderAction, HeaderActionEvent, HeaderTab } from '../header-model';
import { HeaderTabsComponent } from '../header-tabs';

/** Title with a few actions on the right and a tab strip underneath. */
@Component({
  selector: 'app-header-tabs-nav',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HeaderActionsComponent, HeaderTabsComponent],
  template: `
    <header class="ui-header-bar">
      <div class="ui-header-row">
        <h2 class="ui-header-title">{{ title() }}</h2>
        <app-header-actions [actions]="actions()" (action)="action.emit($event)" />
      </div>
      <app-header-tabs [tabs]="tabs()" [(value)]="tab" />
    </header>
  `,
  styles: `:host { display: block; min-width: 0; }`,
})
export class HeaderTabsNavComponent {
  readonly title = input('');
  readonly tabs = input<readonly HeaderTab[]>([]);
  /** Id of the selected tab. */
  readonly tab = model('');
  readonly actions = input<readonly HeaderAction[]>([]);
  readonly action = output<HeaderActionEvent>();
}