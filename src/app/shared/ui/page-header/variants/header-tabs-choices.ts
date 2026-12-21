import { ChangeDetectionStrategy, Component, input, model, output } from '@angular/core';
import { HeaderFilterBarComponent } from '../header-filter-bar';
import { HeaderAction, HeaderActionEvent, HeaderSelectOption, HeaderTab } from '../header-model';
import { HeaderTabsComponent } from '../header-tabs';

/** Title, status tabs with counts, then filter and clear buttons beside choice chips. */
@Component({
  selector: 'app-header-tabs-choices',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HeaderFilterBarComponent, HeaderTabsComponent],
  template: `
    <header class="ui-header-bar">
      <h2 class="ui-header-title">{{ title() }}</h2>
      <app-header-tabs [tabs]="tabs()" [(value)]="tab" />
      <app-header-filter-bar
        [showSearch]="false"
        [choices]="choices()"
        [(choice)]="choice"
        [actions]="actions()"
        [activeCount]="choice() ? 1 : 0"
        [resetLabel]="resetLabel()"
        (action)="action.emit($event)"
        (filtersReset)="onReset()"
      />
    </header>
  `,
  styles: `:host { display: block; min-width: 0; }`,
})
export class HeaderTabsChoicesComponent {
  readonly title = input('');
  readonly tabs = input<readonly HeaderTab[]>([]);
  readonly tab = model('');
  readonly choices = input<readonly HeaderSelectOption[]>([]);
  /** Id of the selected choice chip, or an empty string. */
  readonly choice = model('');
  readonly actions = input<readonly HeaderAction[]>([]);
  readonly resetLabel = input('');
  readonly action = output<HeaderActionEvent>();
  readonly filtersReset = output<void>();

  protected onReset(): void {
    this.choice.set('');
    this.filtersReset.emit();
  }
}