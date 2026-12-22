import { ChangeDetectionStrategy, Component, computed, effect, input, output, viewChild } from '@angular/core';
import {
  DropDownListComponent,
  DropDownListModule,
  VirtualScrollService,
  type DropDownListModel,
  type FieldSettingsModel,
  type FilterType,
  type FilteringEventArgs,
} from '@syncfusion/ej2-angular-dropdowns';
import type { Query } from '@syncfusion/ej2-data';
import { SfListData, applySfModel, sfFields, sfModelExtra, sfOption } from '../sf-options';

/**
 * Opt-in virtual scroll for DropDownList, ComboBox, AutoComplete, and MultiSelect.
 * Those components share the `DropDownsVirtualScroll` token. Add this on the screen
 * that sets `enableVirtualization`.
 */
export const SF_DROPDOWN_VIRTUAL_PROVIDERS = [VirtualScrollService];

export type SfDropdownOptions = Partial<DropDownListModel> & {
  /** Folded into `fields.groupBy` when `options.fields` is omitted. */
  groupBy?: string;
  /** Field name folded into `fields.disabled` when `options.fields` is omitted. */
  disabledField?: string;
};

const BOUND = [
  'dataSource',
  'fields',
  'value',
  'placeholder',
  'allowFiltering',
  'filterType',
  'showClearButton',
  'enableVirtualization',
  'enabled',
  'readonly',
  'cssClass',
  'width',
  'itemTemplate',
  'valueTemplate',
  'groupTemplate',
  'query',
  'groupBy',
  'disabledField',
] as const;

@Component({
  selector: 'app-sf-dropdown',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DropDownListModule],
  template: `
    <ejs-dropdownlist
      [dataSource]="view().dataSource"
      [fields]="view().fields"
      [value]="view().value"
      [placeholder]="view().placeholder"
      [allowFiltering]="view().allowFiltering"
      [filterType]="view().filterType"
      [showClearButton]="view().showClearButton"
      [enableVirtualization]="view().enableVirtualization"
      [enabled]="view().enabled"
      [readonly]="view().readonly"
      [cssClass]="view().cssClass"
      [width]="view().width"
      [query]="view().query"
      (change)="onChange($event)"
      (filtering)="filtering.emit($event)"
    />
  `,
  styles: `
    :host { display: block; width: 100%; }
  `,
})
export class SfDropdownComponent {
  private readonly control = viewChild(DropDownListComponent);

  readonly data = input<SfListData>([]);
  readonly fields = input<FieldSettingsModel>({ text: 'text', value: 'id' });
  readonly value = input<string | number | boolean | null>(null);
  readonly placeholder = input('เลือก');
  readonly allowFiltering = input(false);
  readonly filterType = input<FilterType>('StartsWith');
  readonly showClearButton = input(false);
  /** Needs `SF_DROPDOWN_VIRTUAL_PROVIDERS` on the same injector. */
  readonly enableVirtualization = input(false);
  readonly disabled = input(false);
  readonly readOnly = input(false);
  readonly cssClass = input('');
  readonly width = input<string | number>('100%');
  readonly groupBy = input<string | undefined>(undefined);
  readonly disabledField = input<string | undefined>(undefined);
  readonly itemTemplate = input<string | undefined>(undefined);
  readonly valueTemplate = input<string | undefined>(undefined);
  readonly groupTemplate = input<string | undefined>(undefined);
  readonly query = input<Query | undefined>(undefined);
  readonly options = input<SfDropdownOptions>({});
  readonly valueChange = output<string>();
  readonly filtering = output<FilteringEventArgs>();

  protected readonly view = computed(() => {
    const options = this.options();
    const pick = <T>(key: string, fallback: T): T => sfOption(options, key, fallback);
    return {
      dataSource: pick('dataSource', this.data()),
      fields: sfFields(this.fields(), options, this.groupBy(), this.disabledField()),
      value: pick('value', this.value()),
      placeholder: pick('placeholder', this.placeholder()),
      allowFiltering: pick('allowFiltering', this.allowFiltering()),
      filterType: pick('filterType', this.filterType()),
      showClearButton: pick('showClearButton', this.showClearButton()),
      enableVirtualization: pick('enableVirtualization', this.enableVirtualization()),
      enabled: pick('enabled', !this.disabled()),
      readonly: pick('readonly', this.readOnly()),
      cssClass: pick('cssClass', this.cssClass()),
      width: pick('width', this.width()),
      itemTemplate: pick('itemTemplate', this.itemTemplate()),
      valueTemplate: pick('valueTemplate', this.valueTemplate()),
      groupTemplate: pick('groupTemplate', this.groupTemplate()),
      query: pick('query', this.query()),
    };
  });

  constructor() {
    effect(() => {
      const control = this.control();
      applySfModel(control, sfModelExtra(this.options(), BOUND));
      // Do not bind null templates in the template — Syncfusion reads .elementRef on null.
      if (!control?.element) return;
      const view = this.view();
      const templates: Record<string, unknown> = {};
      if (view.itemTemplate) templates['itemTemplate'] = view.itemTemplate;
      if (view.valueTemplate) templates['valueTemplate'] = view.valueTemplate;
      if (view.groupTemplate) templates['groupTemplate'] = view.groupTemplate;
      if (Object.keys(templates).length) {
        control.setProperties(templates, true);
      }
    });
  }

  protected onChange(event: { value?: unknown; isInteracted?: boolean }): void {
    if (event.value != null) {
      this.valueChange.emit(String(event.value));
      return;
    }
    if (event.isInteracted) this.valueChange.emit('');
  }
}
