import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { SfButtonComponent } from '../../../sf/sf-button/sf-button';
import { SfDatepickerComponent } from '../../../sf/sf-datepicker/sf-datepicker';
import { SfDropdownComponent } from '../../../sf/sf-dropdown/sf-dropdown';
import { SfTextboxComponent } from '../../../sf/sf-textbox/sf-textbox';
import { HeaderActionsComponent } from '../header-actions';
import {
  HeaderAction,
  HeaderActionEvent,
  HeaderFilter,
  HeaderFilterValues,
  activeFilterCount,
  emptyFilters,
} from '../header-model';

/**
 * Previous and next arrows above the title, a key action on the right, then a row of inputs
 * and dropdown filters with a reset button. Reset clears every value this header holds.
 */
@Component({
  selector: 'app-header-nav-reset',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HeaderActionsComponent, SfButtonComponent, SfDatepickerComponent, SfDropdownComponent, SfTextboxComponent],
  template: `
    <header class="ui-header-bar">
      <div class="ui-header-row">
        <div class="hnr-head">
          <div class="ui-header-group">
            <app-sf-button
              variant="flat"
              size="small"
              iconCss="e-icons e-chevron-left"
              [ariaLabel]="labels().prev"
              [title]="labels().prev"
              (clicked)="prev.emit()"
            />
            <app-sf-button
              variant="flat"
              size="small"
              iconCss="e-icons e-chevron-right"
              [ariaLabel]="labels().next"
              [title]="labels().next"
              (clicked)="next.emit()"
            />
          </div>
          <h2 class="ui-header-title">{{ title() }}</h2>
        </div>
        <app-header-actions [actions]="actions()" (action)="action.emit($event)" />
      </div>
      <div class="ui-header-group">
        @if (textPlaceholder()) {
          <div class="ui-header-field">
            <app-sf-textbox [placeholder]="textPlaceholder()" [value]="text()" (valueChange)="text.set($event)" />
          </div>
        }
        @for (filter of filters(); track filter.key) {
          <div class="ui-header-field">
            <app-sf-dropdown
              [data]="filter.options"
              [placeholder]="filter.placeholder"
              [showClearButton]="true"
              [value]="values()[filter.key] || null"
              (valueChange)="setValue(filter.key, $event)"
            />
          </div>
        }
        @if (showDate()) {
          <div class="ui-header-field">
            <app-sf-datepicker [value]="date()" [placeholder]="datePlaceholder()" (valueChange)="date.set($event)" />
          </div>
        }
        <app-sf-button
          variant="flat"
          iconCss="e-icons e-reset"
          [content]="resetLabel() || labels().reset"
          [disabled]="activeCount() === 0"
          (clicked)="onReset()"
        />
      </div>
    </header>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .hnr-head { display: grid; gap: var(--space-1); min-width: 0; }
  `,
})
export class HeaderNavResetComponent {
  readonly title = input('');
  readonly actions = input<readonly HeaderAction[]>([]);
  readonly filters = input<readonly HeaderFilter[]>([]);
  /** Selected option id per filter key. */
  readonly values = model<HeaderFilterValues>({});
  /** Shows a text input when set (for example an e-mail or keyword). */
  readonly textPlaceholder = input('');
  readonly text = model('');
  readonly showDate = input(false);
  readonly datePlaceholder = input('เลือกวันที่');
  readonly date = model<Date | null>(null);
  readonly resetLabel = input('');

  readonly action = output<HeaderActionEvent>();
  readonly prev = output<void>();
  readonly next = output<void>();
  readonly filtersReset = output<void>();

  protected readonly labels = computed(() => {
    localeSignal();
    return { prev: t('headerPrev'), next: t('headerNext'), reset: t('headerReset') };
  });

  protected readonly activeCount = computed(
    () => activeFilterCount(this.values()) + (this.text().trim() ? 1 : 0) + (this.date() ? 1 : 0),
  );

  protected setValue(key: string, id: string): void {
    this.values.update((current) => ({ ...current, [key]: id ?? '' }));
  }

  protected onReset(): void {
    this.values.set(emptyFilters(this.filters().map((filter) => filter.key)));
    this.text.set('');
    this.date.set(null);
    this.filtersReset.emit();
  }
}