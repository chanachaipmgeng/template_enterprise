import { ChangeDetectionStrategy, Component, computed, effect, input, output, viewChild } from '@angular/core';
import {
  CheckBoxSelectionService,
  ListBoxComponent,
  ListBoxModule,
  type FieldSettingsModel,
  type ListBoxModel,
  type SelectionMode,
  type SelectionSettingsModel,
  type ToolbarSettingsModel,
} from '@syncfusion/ej2-angular-dropdowns';
import { SfListData, applySfModel, sfModelExtra, sfOption, sfStringList } from '../sf-options';

export type SfListBoxOptions = Partial<ListBoxModel>;

const DUAL_TOOLS = ['moveUp', 'moveDown', 'moveTo', 'moveFrom', 'moveAllTo', 'moveAllFrom'];

const BOUND = [
  'dataSource',
  'fields',
  'value',
  'height',
  'enabled',
  'allowFiltering',
  'allowDragAndDrop',
  'scope',
  'selectionSettings',
  'toolbarSettings',
  'cssClass',
] as const;

let listBoxSeq = 0;

@Component({
  selector: 'app-sf-list-box',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ListBoxModule],
  providers: [CheckBoxSelectionService],
  template: `
    <div class="sf-list-box" [class.sf-list-box--dual]="dual()">
      <ejs-listbox
        [dataSource]="view().dataSource"
        [fields]="view().fields"
        [value]="view().value"
        [height]="view().height"
        [enabled]="view().enabled"
        [allowFiltering]="view().allowFiltering"
        [allowDragAndDrop]="view().allowDragAndDrop"
        [scope]="view().scope"
        [selectionSettings]="view().selectionSettings"
        [toolbarSettings]="view().toolbarSettings"
        [cssClass]="view().cssClass"
        (change)="onSourceChange($event)"
      />
      @if (targetData(); as target) {
        <ejs-listbox
          [attr.id]="pairKey"
          [dataSource]="target"
          [fields]="view().fields"
          [value]="targetValue()"
          [height]="view().height"
          [enabled]="view().enabled"
          [allowDragAndDrop]="view().allowDragAndDrop"
          [selectionSettings]="view().selectionSettings"
          [cssClass]="view().cssClass"
          (change)="onTargetChange($event)"
        />
      }
    </div>
  `,
  styles: `
    :host { display: block; width: 100%; }
    .sf-list-box--dual {
      display: flex;
      align-items: flex-start;
      gap: var(--space-2);
    }
    .sf-list-box--dual > ejs-listbox {
      flex: 1 1 0;
      min-width: 0;
    }
  `,
})
export class SfListBoxComponent {
  private readonly control = viewChild(ListBoxComponent);
  protected readonly pairKey = `sf-lb-${++listBoxSeq}`;

  readonly data = input<SfListData>([]);
  readonly fields = input<FieldSettingsModel>({ text: 'text', value: 'value' });
  readonly value = input<readonly string[]>([]);
  /** Second list. When set, this component renders a dual list with move tools and drag between the lists. */
  readonly targetData = input<SfListData | null>(null);
  readonly targetValue = input<readonly string[]>([]);
  readonly selection = input<SelectionMode>('Multiple');
  readonly showCheckbox = input(false);
  readonly showSelectAll = input(false);
  readonly allowDragAndDrop = input(false);
  readonly allowFiltering = input(false);
  readonly height = input<string | number>('280px');
  readonly disabled = input(false);
  readonly cssClass = input('');
  readonly options = input<SfListBoxOptions>({});
  readonly valueChange = output<string[]>();
  readonly targetValueChange = output<string[]>();

  protected readonly dual = computed(() => this.targetData() != null);

  protected readonly view = computed(() => {
    const options = this.options();
    const pick = <T>(key: string, fallback: T): T => sfOption(options, key, fallback);
    const dual = this.targetData() != null;
    const selectionSettings: SelectionSettingsModel = pick('selectionSettings', {
      mode: this.selection(),
      showCheckbox: this.showCheckbox(),
      showSelectAll: this.showSelectAll(),
    });
    const toolbarSettings: ToolbarSettingsModel = pick(
      'toolbarSettings',
      dual ? { items: DUAL_TOOLS, position: 'Right' } : { items: [] },
    );
    return {
      dataSource: pick('dataSource', this.data()),
      fields: pick('fields', this.fields()),
      value: pick('value', this.value()),
      height: pick('height', this.height()),
      enabled: pick('enabled', !this.disabled()),
      allowFiltering: pick('allowFiltering', this.allowFiltering()),
      allowDragAndDrop: pick('allowDragAndDrop', dual || this.allowDragAndDrop()),
      scope: pick('scope', dual ? `#${this.pairKey}` : ''),
      selectionSettings,
      toolbarSettings,
      cssClass: pick('cssClass', this.cssClass()),
    };
  });

  constructor() {
    effect(() => {
      applySfModel(this.control(), sfModelExtra(this.options(), BOUND));
    });
  }

  protected onSourceChange(event: { value?: unknown }): void {
    this.valueChange.emit(sfStringList(event.value));
  }

  protected onTargetChange(event: { value?: unknown }): void {
    this.targetValueChange.emit(sfStringList(event.value));
  }
}
