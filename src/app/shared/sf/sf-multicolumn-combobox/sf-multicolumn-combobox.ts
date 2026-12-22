import { ChangeDetectionStrategy, Component, computed, effect, input, output, viewChild } from '@angular/core';
import {
  MultiColumnComboBoxComponent,
  MultiColumnComboBoxModule,
  type ColumnModel,
  type FilterType,
  type GridSettingsModel,
  type MultiColumnComboBoxModel,
} from '@syncfusion/ej2-angular-multicolumn-combobox';
import type { Query } from '@syncfusion/ej2-data';
import { SfListData, applySfModel, sfModelExtra, sfOption } from '../sf-options';

export type SfMultiColumn = ColumnModel;
export type SfMultiColumnComboBoxOptions = Partial<MultiColumnComboBoxModel>;

const BOUND = [
  'dataSource',
  'columns',
  'fields',
  'value',
  'placeholder',
  'allowFiltering',
  'allowSorting',
  'enableVirtualization',
  'gridSettings',
  'filterType',
  'showClearButton',
  'disabled',
  'readonly',
  'width',
  'cssClass',
  'query',
] as const;

@Component({
  selector: 'app-sf-multicolumn-combobox',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MultiColumnComboBoxModule],
  template: `
    <ejs-multicolumncombobox
      [dataSource]="view().dataSource"
      [columns]="view().columns"
      [fields]="view().fields"
      [value]="view().value"
      [placeholder]="view().placeholder"
      [allowFiltering]="view().allowFiltering"
      [allowSorting]="view().allowSorting"
      [enableVirtualization]="view().enableVirtualization"
      [gridSettings]="view().gridSettings"
      [filterType]="view().filterType"
      [showClearButton]="view().showClearButton"
      [disabled]="view().disabled"
      [readonly]="view().readonly"
      [width]="view().width"
      [cssClass]="view().cssClass"
      [query]="view().query"
      (change)="onChange($event)"
    />
  `,
  styles: `
    :host { display: block; width: 100%; }
  `,
})
export class SfMultiColumnComboBoxComponent {
  private readonly control = viewChild(MultiColumnComboBoxComponent);

  readonly data = input<SfListData>([]);
  readonly columns = input<SfMultiColumn[]>([]);
  readonly fields = input<NonNullable<MultiColumnComboBoxModel['fields']>>({ text: 'text', value: 'value' });
  readonly value = input<string | number | null>(null);
  readonly placeholder = input('');
  readonly allowFiltering = input(true);
  readonly allowSorting = input(true);
  readonly enableVirtualization = input(false);
  readonly gridSettings = input<GridSettingsModel>({});
  readonly filterType = input<FilterType | string>('StartsWith');
  readonly showClearButton = input(false);
  readonly disabled = input(false);
  readonly readOnly = input(false);
  readonly width = input<string | number>('100%');
  readonly cssClass = input('');
  readonly query = input<Query | undefined>(undefined);
  readonly options = input<SfMultiColumnComboBoxOptions>({});
  readonly valueChange = output<string>();

  protected readonly view = computed(() => {
    const options = this.options();
    const pick = <T>(key: string, fallback: T): T => sfOption(options, key, fallback);
    return {
      dataSource: pick('dataSource', this.data()),
      columns: pick('columns', this.columns()),
      fields: pick('fields', this.fields()),
      value: pick('value', this.value()),
      placeholder: pick('placeholder', this.placeholder()),
      allowFiltering: pick('allowFiltering', this.allowFiltering()),
      allowSorting: pick('allowSorting', this.allowSorting()),
      enableVirtualization: pick('enableVirtualization', this.enableVirtualization()),
      gridSettings: pick('gridSettings', this.gridSettings()),
      filterType: pick('filterType', this.filterType()),
      showClearButton: pick('showClearButton', this.showClearButton()),
      disabled: pick('disabled', this.disabled()),
      readonly: pick('readonly', this.readOnly()),
      width: pick('width', this.width()),
      cssClass: pick('cssClass', this.cssClass()),
      query: pick('query', this.query()),
    };
  });

  constructor() {
    effect(() => {
      applySfModel(this.control(), sfModelExtra(this.options(), BOUND));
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
