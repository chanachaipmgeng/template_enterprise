import { ChangeDetectionStrategy, Component, computed, effect, input, output, viewChild } from '@angular/core';
import {
  DropDownTreeComponent,
  DropDownTreeModule,
  type DdtFilteringEventArgs,
  type DropDownTreeModel,
  type FieldsModel,
  type TreeSettingsModel,
} from '@syncfusion/ej2-angular-dropdowns';
import type { DataManager } from '@syncfusion/ej2-data';
import { applySfModel, sfModelExtra, sfOption } from '../sf-options';

export type SfDropdownTreeOptions = Partial<DropDownTreeModel>;

const BOUND = [
  'fields',
  'value',
  'placeholder',
  'showCheckBox',
  'allowFiltering',
  'treeSettings',
  'enabled',
  'width',
  'cssClass',
  'allowMultiSelection',
  'showClearButton',
  'showSelectAll',
] as const;

@Component({
  selector: 'app-sf-dropdown-tree',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DropDownTreeModule],
  template: `
    <ejs-dropdowntree
      [fields]="view().fields"
      [value]="view().value"
      [placeholder]="view().placeholder"
      [showCheckBox]="view().showCheckBox"
      [allowFiltering]="view().allowFiltering"
      [treeSettings]="view().treeSettings"
      [enabled]="view().enabled"
      [width]="view().width"
      [cssClass]="view().cssClass"
      [allowMultiSelection]="view().allowMultiSelection"
      [showClearButton]="view().showClearButton"
      [showSelectAll]="view().showSelectAll"
      (change)="onChange($event)"
      (filtering)="filtering.emit($event)"
    />
  `,
  styles: `
    :host { display: block; width: 100%; }
  `,
})
export class SfDropdownTreeComponent {
  private readonly control = viewChild(DropDownTreeComponent);

  /** Hierarchical rows, or a flat list when `fields.parentValue` is set. */
  readonly data = input<readonly object[] | DataManager>([]);
  /**
   * Text, value, and either `child` (nested) or `parentValue` (self-referential).
   * `data` is copied onto `fields.dataSource` when that key is empty.
   */
  readonly fields = input<FieldsModel>({});
  readonly value = input<readonly string[]>([]);
  readonly placeholder = input('');
  readonly showCheckBox = input(false);
  readonly allowFiltering = input(false);
  readonly treeSettings = input<TreeSettingsModel>({});
  readonly allowMultiSelection = input(false);
  readonly showClearButton = input(false);
  readonly showSelectAll = input(false);
  readonly disabled = input(false);
  readonly width = input<string | number>('100%');
  readonly cssClass = input('');
  readonly options = input<SfDropdownTreeOptions>({});
  readonly valueChange = output<string[]>();
  readonly filtering = output<DdtFilteringEventArgs>();

  protected readonly view = computed(() => {
    const options = this.options();
    const pick = <T>(key: string, fallback: T): T => sfOption(options, key, fallback);
    return {
      fields: this.resolvedFields(),
      value: pick('value', this.value()),
      placeholder: pick('placeholder', this.placeholder()),
      showCheckBox: pick('showCheckBox', this.showCheckBox()),
      allowFiltering: pick('allowFiltering', this.allowFiltering()),
      treeSettings: pick('treeSettings', this.treeSettings()),
      enabled: pick('enabled', !this.disabled()),
      width: pick('width', this.width()),
      cssClass: pick('cssClass', this.cssClass()),
      allowMultiSelection: pick('allowMultiSelection', this.allowMultiSelection()),
      showClearButton: pick('showClearButton', this.showClearButton()),
      showSelectAll: pick('showSelectAll', this.showSelectAll()),
    };
  });

  private readonly resolvedFields = computed(() => {
    const options = this.options();
    const base: FieldsModel = { ...(options.fields ?? this.fields()) };
    if (!base.text) base.text = 'text';
    if (!base.value) base.value = 'id';
    if (!base.parentValue && base.child == null) base.child = 'children';
    if (base.dataSource == null) {
      base.dataSource = this.data() as FieldsModel['dataSource'];
    }
    return base;
  });

  constructor() {
    effect(() => {
      applySfModel(this.control(), sfModelExtra(this.options(), BOUND));
    });
  }

  protected onChange(event: { value?: string[] | null }): void {
    this.valueChange.emit(event.value ?? []);
  }
}
