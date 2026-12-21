import { ChangeDetectionStrategy, Component, input, model, output } from '@angular/core';
import { HeaderActionsComponent } from '../header-actions';
import { HeaderAction, HeaderActionEvent, HeaderTab } from '../header-model';
import { HeaderTabsComponent } from '../header-tabs';

/** Section header: eyebrow and title on the left, actions and a count on the right, tabs below. */
@Component({
  selector: 'app-header-section',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HeaderActionsComponent, HeaderTabsComponent],
  template: `
    <header class="ui-header-bar">
      <div class="ui-header-row hs-top">
        <div class="hs-copy">
          @if (eyebrow()) {
            <p class="ui-header-sub">{{ eyebrow() }}</p>
          }
          <h2 class="ui-header-title">{{ title() }}</h2>
        </div>
        <div class="hs-side">
          <app-header-actions [actions]="actions()" (action)="action.emit($event)" />
          @if (countLabel()) {
            <span class="ui-pill hs-count">{{ countLabel() }}</span>
          }
        </div>
      </div>
      <app-header-tabs [tabs]="tabs()" [(value)]="tab" />
    </header>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .hs-top { align-items: flex-start; }
    .hs-copy { display: grid; gap: var(--space-0-5); min-width: 0; }
    .hs-side { display: grid; justify-items: end; gap: var(--space-2); }
    .hs-count { align-self: auto; }
  `,
})
export class HeaderSectionComponent {
  readonly eyebrow = input('');
  readonly title = input('');
  readonly tabs = input<readonly HeaderTab[]>([]);
  readonly tab = model('');
  readonly actions = input<readonly HeaderAction[]>([]);
  /** Short total shown under the actions, for example "85 เอกสาร". */
  readonly countLabel = input('');
  readonly action = output<HeaderActionEvent>();
}