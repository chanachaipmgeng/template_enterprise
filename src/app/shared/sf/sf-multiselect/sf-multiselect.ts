import { ChangeDetectionStrategy, Component, computed, effect, input, output, viewChild } from '@angular/core';
import {
  CheckBoxSelectionService,
  MultiSelectComponent,
  MultiSelectModule,
  type FieldSettingsModel,
  type FilterType,
  type FilteringEventArgs,
  type MultiSelectModel,
} from '@syncfusion/ej2-angular-dropdowns';
import type { Query } from '@syncfusion/ej2-data';
import { SfListData, applySfModel, sfFields, sfModelExtra, sfOption, sfStringList } from '../sf-options';

export { SF_DROPDOWN_VIRTUAL_PROVIDERS } from '../sf-dropdown/sf-dropdown';

/**
 * Checkbox mode needs this token. It stays on the wrapper because CheckBox is already
 * part of the public mode list and existing screens do not add the provider themselves.
 * Virtual scroll stays opt-in via `SF_DROPDOWN_VIRTUAL_PROVIDERS`.
 */
export const SF_MULTISELECT_CHECKBOX_PROVIDERS = [CheckBoxSelectionService];

export type SfMultiSelectMode = 'Default' | 'Box' | 'Delimiter' | 'CheckBox';

export type SfMultiSelectOptions = Partial<MultiSelectModel> & {
  /** Folded into `fields.groupBy` when `options.fields` is omitted. */
  groupBy?: string;
};

const BOUND = [
  'dataSource',
  'fields',
  'value',
  'enabled',
  'placeholder',
  'mode',
  'allowFiltering',
  'filterBarPlaceholder',
  'changeOnBlur',
  'showSelectAll',
  'showDropDownIcon',
  'width',
  'cssClass',
  'allowCustomValue',
  'enableVirtualization',
  'enableGroupCheckBox',
  'itemTemplate',
  'groupTemplate',
  'showClearButton',
  'filterType',
  'query',
  'groupBy',
] as const;

@Component({
  selector: 'app-sf-multiselect',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MultiSelectModule],
  providers: SF_MULTISELECT_CHECKBOX_PROVIDERS,
  template: `
    <ejs-multiselect
      [dataSource]="view().dataSource"
      [fields]="view().fields"
      [value]="view().value"
      [enabled]="view().enabled"
      [placeholder]="view().placeholder"
      [mode]="view().mode"
      [allowFiltering]="view().allowFiltering"
      [filterBarPlaceholder]="view().filterBarPlaceholder"
      [changeOnBlur]="view().changeOnBlur"
      [showSelectAll]="view().showSelectAll"
      [showDropDownIcon]="view().showDropDownIcon"
      [width]="view().width"
      [cssClass]="view().cssClass"
      [allowCustomValue]="view().allowCustomValue"
      [enableVirtualization]="view().enableVirtualization"
      [enableGroupCheckBox]="view().enableGroupCheckBox"
      [showClearButton]="view().showClearButton"
      [filterType]="view().filterType"
      [query]="view().query"
      (change)="onChange($event)"
      (filtering)="filtering.emit($event)"
    />
  `,
  styles: `
    :host { display: block; width: 100%; }
  `,
})
export class SfMultiSelectComponent {
  private readonly control = viewChild(MultiSelectComponent);

  readonly items = input<SfListData>([]);
  readonly fields = input<FieldSettingsModel>({ text: 'text', value: 'value' });
  readonly value = input<string[]>([]);
  readonly placeholder = input('เลือกได้หลายรายการ...');
  readonly disabled = input(false);
  readonly width = input<string | number>('100%');
  readonly cssClass = input('');
  readonly mode = input<SfMultiSelectMode>('Box');
  readonly allowFiltering = input(true);
  /** false emits on each tick. true emits when the popup closes. */
  readonly changeOnBlur = input(true);
  readonly showSelectAll = input(false);
  readonly showDropDownIcon = input(true);
  readonly filterBarPlaceholder = input('ค้นหา...');
  readonly allowCustomValue = input(false);
  /** Needs `SF_DROPDOWN_VIRTUAL_PROVIDERS` on the same injector. */
  readonly enableVirtualization = input(false);
  readonly enableGroupCheckBox = input(false);
  readonly showClearButton = input(false);
  readonly filterType = input<FilterType>('StartsWith');
  readonly groupBy = input<string | undefined>(undefined);
  readonly itemTemplate = input<string | undefined>(undefined);
  readonly groupTemplate = input<string | undefined>(undefined);
  readonly query = input<Query | undefined>(undefined);
  readonly options = input<SfMultiSelectOptions>({});
  readonly valueChange = output<string[]>();
  readonly filtering = output<FilteringEventArgs>();

  protected readonly view = computed(() => {
    const options = this.options();
    const pick = <T>(key: string, fallback: T): T => sfOption(options, key, fallback);
    return {
      dataSource: pick('dataSource', this.items()),
      fields: sfFields(this.fields(), options, this.groupBy()),
      value: pick('value', this.value()),
      enabled: pick('enabled', !this.disabled()),
      placeholder: pick('placeholder', this.placeholder()),
      mode: pick('mode', this.mode()),
      allowFiltering: pick('allowFiltering', this.allowFiltering()),
      filterBarPlaceholder: pick('filterBarPlaceholder', this.filterBarPlaceholder()),
      changeOnBlur: pick('changeOnBlur', this.changeOnBlur()),
      showSelectAll: pick('showSelectAll', this.showSelectAll()),
      showDropDownIcon: pick('showDropDownIcon', this.showDropDownIcon()),
      width: pick('width', this.width()),
      cssClass: pick('cssClass', this.cssClass()),
      allowCustomValue: pick('allowCustomValue', this.allowCustomValue()),
      enableVirtualization: pick('enableVirtualization', this.enableVirtualization()),
      enableGroupCheckBox: pick('enableGroupCheckBox', this.enableGroupCheckBox()),
      itemTemplate: pick('itemTemplate', this.itemTemplate()),
      groupTemplate: pick('groupTemplate', this.groupTemplate()),
      showClearButton: pick('showClearButton', this.showClearButton()),
      filterType: pick('filterType', this.filterType()),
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
      if (view.groupTemplate) templates['groupTemplate'] = view.groupTemplate;
      if (Object.keys(templates).length) {
        control.setProperties(templates, true);
      }
    });
  }

  protected onChange(event: { value?: unknown }): void {
    this.valueChange.emit(sfStringList(event.value));
  }
}
