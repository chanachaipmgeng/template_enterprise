import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CheckBoxSelectionService, MultiSelectModule } from '@syncfusion/ej2-angular-dropdowns';

export interface SfMultiSelectOptions {
  placeholder?: string;
  mode?: 'Default' | 'Box' | 'Delimiter' | 'CheckBox';
  allowFiltering?: boolean;
  showSelectAll?: boolean;
  showDropDownIcon?: boolean;
  filterBarPlaceholder?: string;
  /** false ส่งค่าทุกครั้งที่ติ๊ก · true ส่งเมื่อปิดรายการ */
  changeOnBlur?: boolean;
  width?: string;
  cssClass?: string;
}

@Component({
  selector: 'app-sf-multiselect',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MultiSelectModule],
  providers: [CheckBoxSelectionService],
  template: `
    <ejs-multiselect
      [dataSource]="items()"
      [fields]="fields()"
      [value]="value()"
      [enabled]="!disabled()"
      [placeholder]="options().placeholder ?? placeholder()"
      [mode]="options().mode ?? 'Box'"
      [allowFiltering]="options().allowFiltering ?? true"
      [filterBarPlaceholder]="options().filterBarPlaceholder ?? 'ค้นหา...'"
      [changeOnBlur]="options().changeOnBlur ?? true"
      [showSelectAll]="options().showSelectAll ?? false"
      [showDropDownIcon]="options().showDropDownIcon ?? true"
      [width]="options().width ?? width()"
      [cssClass]="options().cssClass ?? cssClass()"
      (change)="onChange($event)"
    />
  `,
  styles: `
    :host { display: block; width: 100%; }
  `,
})
export class SfMultiSelectComponent {
  readonly items = input<object[] | string[]>([]);
  readonly fields = input<{ text: string; value: string }>({ text: 'text', value: 'value' });
  readonly value = input<string[]>([]);
  readonly placeholder = input('เลือกได้หลายรายการ...');
  readonly disabled = input(false);
  readonly width = input('100%');
  readonly cssClass = input('');
  readonly options = input<SfMultiSelectOptions>({});
  readonly valueChange = output<string[]>();

  protected onChange(event: { value?: unknown }): void {
    const raw = event.value;
    const next = Array.isArray(raw) ? raw.map((item) => String(item)) : [];
    this.valueChange.emit(next);
  }
}
