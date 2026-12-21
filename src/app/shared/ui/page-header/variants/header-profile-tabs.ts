import { ChangeDetectionStrategy, Component, input, model, output } from '@angular/core';
import { PersonAvatarComponent } from '../../person-avatar/person-avatar';
import { HeaderActionsComponent } from '../header-actions';
import { HeaderAction, HeaderActionEvent, HeaderTab } from '../header-model';
import { HeaderTabsComponent } from '../header-tabs';

/** Avatar and name, contextual tabs beside them, quick actions on the right. */
@Component({
  selector: 'app-header-profile-tabs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PersonAvatarComponent, HeaderActionsComponent, HeaderTabsComponent],
  template: `
    <header class="ui-header-bar">
      <div class="ui-header-row">
        <div class="ui-header-group hp-lead">
          <app-person-avatar [personId]="personId() || name()" [name]="name()" [avatarUrl]="avatarUrl()" size="lg" />
          <div class="hp-copy">
            <h2 class="ui-header-title hp-name">{{ name() }}</h2>
            @if (subtitle()) {
              <p class="ui-header-sub">{{ subtitle() }}</p>
            }
          </div>
          <app-header-tabs class="hp-tabs" [tabs]="tabs()" [(value)]="tab" />
        </div>
        <app-header-actions [actions]="actions()" (action)="action.emit($event)" />
      </div>
    </header>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .hp-lead { flex: 1 1 24rem; gap: var(--space-3); flex-wrap: wrap; }
    .hp-copy { display: grid; min-width: 0; }
    .hp-name { font-size: var(--text-lg); }
    .hp-tabs { flex: 1 1 12rem; }
  `,
})
export class HeaderProfileTabsComponent {
  readonly name = input('');
  readonly subtitle = input('');
  /** Stable id used to pick the avatar color. Defaults to the name. */
  readonly personId = input('');
  readonly avatarUrl = input('');
  readonly tabs = input<readonly HeaderTab[]>([]);
  readonly tab = model('');
  readonly actions = input<readonly HeaderAction[]>([]);
  readonly action = output<HeaderActionEvent>();
}