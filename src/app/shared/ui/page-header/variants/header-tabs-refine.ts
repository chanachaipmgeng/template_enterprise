import { ChangeDetectionStrategy, Component, input, model, output } from '@angular/core';
import { HeaderFilterBarComponent } from '../header-filter-bar';
import { HeaderAction, HeaderActionEvent, HeaderSelectOption, HeaderTab } from '../header-model';
import { HeaderTabsComponent } from '../header-tabs';

/** Tabs with counts, then a search box, preset filter chips and customization buttons. */
@Component({
  selector: 'app-header-tabs-refine',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HeaderFilterBarComponent, HeaderTabsComponent],
  template: `
    <header class="ui-header-bar">
      <app-header-tabs [tabs]="tabs()" [(value)]="tab" />
      <app-header-filter-bar
        [searchPlaceholder]="searchPlaceholder()"
        [(search)]="search"
        [choices]="choices()"
        [(choice)]="choice"
        [actions]="actions()"
        [activeCount]="activeCount()"
        (searched)="searched.emit($event)"
        (action)="action.emit($event)"
        (filtersReset)="onReset()"
      />
    </header>
  `,
  styles: `:host { display: block; min-width: 0; }`,
})
export class HeaderTabsRefineComponent {
  readonly tabs = input<readonly HeaderTab[]>([]);
  readonly tab = model('');
  readonly search = model('');
  readonly searchPlaceholder = input('');
  readonly choices = input<readonly HeaderSelectOption[]>([]);
  readonly choice = model('');
  /** Filter, columns and similar buttons beside the reset button. */
  readonly actions = input<readonly HeaderAction[]>([]);
  readonly searched = output<string>();
  readonly action = output<HeaderActionEvent>();
  readonly filtersReset = output<void>();

  protected activeCount(): number {
    return (this.search().trim() ? 1 : 0) + (this.choice() ? 1 : 0);
  }

  protected onReset(): void {
    this.search.set('');
    this.choice.set('');
    this.filtersReset.emit();
  }
}