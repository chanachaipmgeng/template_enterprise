import { ChangeDetectionStrategy, Component, input, model, output } from '@angular/core';
import { HeaderActionsComponent } from '../header-actions';
import { HeaderAction, HeaderActionEvent, HeaderTab } from '../header-model';
import { HeaderSearchComponent } from '../header-search';
import { HeaderTabsComponent } from '../header-tabs';

/** Tabs with counts on the left, search and filter actions on the right. */
@Component({
  selector: 'app-header-tabs-search',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HeaderActionsComponent, HeaderSearchComponent, HeaderTabsComponent],
  template: `
    <header class="ui-header-bar">
      <div class="ui-header-row">
        <app-header-tabs class="hts-tabs" [tabs]="tabs()" [(value)]="tab" />
        <div class="ui-header-group hts-tools">
          <app-header-search
            class="ui-header-field"
            [placeholder]="searchPlaceholder()"
            [(value)]="search"
            (searched)="searched.emit($event)"
          />
          <app-header-actions [actions]="actions()" (action)="action.emit($event)" />
        </div>
      </div>
    </header>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .hts-tabs { flex: 1 1 20rem; }
    .hts-tools { flex: 0 1 28rem; justify-content: flex-end; flex-wrap: nowrap; }
    @media (max-width: 900px) {
      .hts-tools { flex: 1 1 100%; flex-wrap: wrap; justify-content: flex-start; }
    }
  `,
})
export class HeaderTabsSearchComponent {
  readonly tabs = input<readonly HeaderTab[]>([]);
  readonly tab = model('');
  readonly search = model('');
  readonly searchPlaceholder = input('');
  readonly actions = input<readonly HeaderAction[]>([]);
  readonly searched = output<string>();
  readonly action = output<HeaderActionEvent>();
}