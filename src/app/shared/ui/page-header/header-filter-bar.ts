import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';
import { SfButtonComponent } from '../../sf/sf-button/sf-button';
import { SfChipsComponent, type SfChip } from '../../sf/sf-chips/sf-chips';
import { HeaderActionsComponent } from './header-actions';
import { HeaderAction, HeaderActionEvent, HeaderSelectOption } from './header-model';
import { HeaderSearchComponent } from './header-search';

/**
 * Filter row: optional search, choice chips, action buttons (filter, columns, ...) and a reset button.
 * The parent owns the state; this row only reports changes.
 */
@Component({
  selector: 'app-header-filter-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HeaderSearchComponent, HeaderActionsComponent, SfChipsComponent, SfButtonComponent],
  template: `
    <div class="ui-header-row">
      <div class="ui-header-group fb-main">
        @if (showSearch()) {
          <app-header-search
            class="ui-header-field"
            [placeholder]="searchPlaceholder()"
            [(value)]="search"
            (searched)="searched.emit($event)"
          />
        }
        @if (choices().length) {
          <app-sf-chips
            class="fb-chips"
            [chips]="chips()"
            [value]="choiceValue()"
            selection="Single"
            (valueChange)="onChoice($event)"
          />
        }
      </div>
      <div class="ui-header-group">
        <app-header-actions [actions]="actions()" (action)="action.emit($event)" />
        @if (showReset()) {
          <app-sf-button
            variant="flat"
            iconCss="e-icons e-reset"
            [content]="resetLabel() || defaultResetLabel()"
            [disabled]="activeCount() === 0"
            (clicked)="filtersReset.emit()"
          />
        }
      </div>
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .fb-main { flex: 1 1 18rem; }
    .fb-chips { min-width: 0; }
  `,
})
export class HeaderFilterBarComponent {
  readonly showSearch = input(true);
  readonly searchPlaceholder = input('');
  readonly search = model('');
  /** Choice chips. At most one is selected. */
  readonly choices = input<readonly HeaderSelectOption[]>([]);
  readonly choice = model('');
  readonly actions = input<readonly HeaderAction[]>([]);
  readonly showReset = input(true);
  readonly resetLabel = input('');
  /** The reset button is disabled while this is zero. */
  readonly activeCount = input(0);

  readonly searched = output<string>();
  readonly action = output<HeaderActionEvent>();
  readonly filtersReset = output<void>();

  protected readonly defaultResetLabel = computed(() => {
    localeSignal();
    return t('headerReset');
  });

  protected readonly chips = computed<SfChip[]>(() =>
    this.choices().map((option) => ({ value: option.id, text: option.text })),
  );
  protected readonly choiceValue = computed(() => (this.choice() ? [this.choice()] : []));

  protected onChoice(value: readonly string[]): void {
    this.choice.set(value[0] ?? '');
  }
}
