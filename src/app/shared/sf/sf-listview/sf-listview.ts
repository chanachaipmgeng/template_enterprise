import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, TemplateRef, computed, input, output } from '@angular/core';
import { ListViewModule, VirtualizationService } from '@syncfusion/ej2-angular-lists';
import { FieldSettingsModel, ListViewModel, SelectEventArgs, SortOrder } from '@syncfusion/ej2-lists';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';

export interface SfListItem {
  id?: string;
  text: string;
  group?: string;
  icon?: string;
  tooltip?: string;
  enabled?: boolean;
  isChecked?: boolean;
  child?: SfListItem[];
}

export interface SfListViewOptions extends Partial<ListViewModel> {
  motion?: MotionInput;
}

const LIST_ANIMATION = { effect: 'SlideLeft' as const, duration: 400, easing: 'ease' };

/**
 * Virtualization is opt-in. Add `SF_LISTVIEW_VIRTUAL_PROVIDERS` on the screen
 * that sets `virtualization`, and give the list a height.
 */
export const SF_LISTVIEW_VIRTUAL_PROVIDERS = [VirtualizationService];

@Component({
  selector: 'app-sf-listview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ListViewModule, MotionWrapperComponent, NgTemplateOutlet],
  template: `
    <app-motion-wrapper [config]="options().motion ?? motion()" variant="none">
      <ejs-listview
        [dataSource]="resolvedData()"
        [fields]="resolvedFields()"
        [height]="resolvedHeight()"
        [width]="resolvedWidth()"
        [cssClass]="options().cssClass ?? cssClass()"
        [headerTitle]="resolvedHeader()"
        [showHeader]="resolvedShowHeader()"
        [showCheckBox]="resolvedCheckBox()"
        [checkBoxPosition]="resolvedCheckPosition()"
        [showIcon]="resolvedShowIcon()"
        [sortOrder]="resolvedSort()"
        [enableVirtualization]="resolvedVirtual()"
        [enabled]="options().enabled ?? true"
        [animation]="options().animation ?? listAnimation"
        [htmlAttributes]="options().htmlAttributes ?? emptyAttrs"
        (select)="select.emit($event)"
      >
        @if (itemTemplate(); as tpl) {
          <ng-template #template let-data>
            <!-- Syncfusion decorates the row's first element child when checkboxes are shown, so the template needs a real element root. -->
            <div class="sf-lv-item"><ng-container *ngTemplateOutlet="tpl; context: { $implicit: data }" /></div>
          </ng-template>
        }
        @if (groupTemplate(); as tpl) {
          <ng-template #groupTemplate let-data>
            <ng-container *ngTemplateOutlet="tpl; context: { $implicit: data }" />
          </ng-template>
        }
        @if (headerTemplate(); as tpl) {
          <ng-template #headerTemplate let-data>
            <ng-container *ngTemplateOutlet="tpl; context: { $implicit: data }" />
          </ng-template>
        }
      </ejs-listview>
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: block; width: 100%; min-width: 0; }
    .sf-lv-item { min-width: 0; }
  `,
})
export class SfListViewComponent {
  readonly items = input<readonly SfListItem[]>([]);
  readonly height = input<string | number>('');
  readonly width = input<string | number>('100%');
  readonly headerTitle = input('');
  readonly showHeader = input(false);
  readonly showCheckBox = input(false);
  readonly checkBoxPosition = input<'Left' | 'Right'>('Left');
  readonly showIcon = input<boolean | undefined>(undefined);
  readonly group = input(false);
  readonly sortOrder = input<SortOrder>('None');
  readonly virtualization = input(false);
  readonly cssClass = input('');
  readonly itemTemplate = input<TemplateRef<{ $implicit: unknown }> | undefined>(undefined);
  readonly groupTemplate = input<TemplateRef<{ $implicit: unknown }> | undefined>(undefined);
  readonly headerTemplate = input<TemplateRef<{ $implicit: unknown }> | undefined>(undefined);
  /** List rows measure themselves when virtualized, so motion stays off. */
  readonly motion = input<MotionInput>('none');
  readonly options = input<SfListViewOptions>({});
  readonly select = output<SelectEventArgs>();

  protected readonly listAnimation = LIST_ANIMATION;
  protected readonly emptyAttrs: { [key: string]: string } = {};

  protected readonly resolvedData = computed(() => {
    if (this.options().dataSource !== undefined) return this.options().dataSource;
    return this.items().map((item) => ({ ...item }));
  });

  protected readonly resolvedFields = computed((): FieldSettingsModel => {
    const fields: FieldSettingsModel = {
      id: 'id',
      text: 'text',
      iconCss: 'icon',
      tooltip: 'tooltip',
      enabled: 'enabled',
      isChecked: 'isChecked',
      child: 'child',
    };
    if (this.group()) fields.groupBy = 'group';
    return { ...fields, ...this.options().fields };
  });

  protected readonly resolvedHeight = computed(() => this.options().height ?? this.height());
  protected readonly resolvedWidth = computed(() => this.options().width ?? this.width());
  protected readonly resolvedHeader = computed(() => this.options().headerTitle ?? this.headerTitle());
  protected readonly resolvedCheckBox = computed(() => this.options().showCheckBox ?? this.showCheckBox());
  protected readonly resolvedCheckPosition = computed(() => this.options().checkBoxPosition ?? this.checkBoxPosition());
  protected readonly resolvedSort = computed(() => this.options().sortOrder ?? this.sortOrder());
  protected readonly resolvedVirtual = computed(() => this.options().enableVirtualization ?? this.virtualization());

  protected readonly resolvedShowHeader = computed(() => {
    const showHeader = this.options().showHeader;
    if (showHeader !== undefined) return showHeader;
    if (this.showHeader()) return true;
    return this.resolvedHeader().trim().length > 0;
  });

  protected readonly resolvedShowIcon = computed(() => {
    const fromOptions = this.options().showIcon;
    if (fromOptions !== undefined) return fromOptions;
    const explicit = this.showIcon();
    if (explicit !== undefined) return explicit;
    return this.items().some((item) => Boolean(item.icon));
  });
}
