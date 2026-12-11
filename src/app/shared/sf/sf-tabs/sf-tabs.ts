import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  computed,
  input,
  output,
  viewChild,
} from '@angular/core';
import { TabComponent, TabModule } from '@syncfusion/ej2-angular-navigations';
import {
  DragEventArgs,
  HeaderPosition,
  OverflowMode,
  RemoveEventArgs,
  SelectEventArgs,
  TabItemModel,
  TabModel,
} from '@syncfusion/ej2-navigations';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { sfSurfaceMotionClass } from '../../motion/sf-surface-motion';
import { bindUnboundSfOptions, sfOption } from '../sf-options';

export type SfTabOverflowMode = OverflowMode;
export type SfTabHeaderPlacement = HeaderPosition;

export interface SfTabItem {
  text: string;
  iconCss?: string;
  iconPosition?: 'Left' | 'Right' | 'Top' | 'Bottom';
  content?: string;
  template?: TemplateRef<unknown>;
  disabled?: boolean;
  cssClass?: string;
  id?: string;
}

const BOUND = [
  'selectedItem',
  'overflowMode',
  'showCloseButton',
  'allowDragAndDrop',
  'headerPlacement',
  'height',
  'width',
  'items',
  'cssClass',
] as const;

@Component({
  selector: 'app-sf-tabs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TabModule, MotionWrapperComponent, NgTemplateOutlet],
  template: `
    <app-motion-wrapper [config]="motion()" variant="slide-in" [refreshKey]="bound().selected">
      <ejs-tab
        [selectedItem]="bound().selected"
        [overflowMode]="bound().overflowMode"
        [showCloseButton]="bound().closable"
        [allowDragAndDrop]="bound().reorder"
        [headerPlacement]="bound().headerPlacement"
        [height]="bound().height"
        [width]="bound().width"
        [cssClass]="surfaceClass()"
        (selected)="onSelected($event)"
        (removed)="onRemoved($event)"
        (dragged)="onDragged($event)"
      >
        <e-tabitems>
          @for (pane of panes(); track pane.key) {
            <e-tabitem [header]="pane.header" [disabled]="pane.disabled" [cssClass]="pane.cssClass" [id]="pane.id">
              <ng-template #content>
                @if (pane.template) {
                  <ng-container [ngTemplateOutlet]="pane.template" [ngTemplateOutletContext]="{ $implicit: pane }" />
                } @else {
                  {{ pane.content }}
                }
              </ng-template>
            </e-tabitem>
          }
        </e-tabitems>
      </ejs-tab>
    </app-motion-wrapper>
  `,
})
export class SfTabsComponent {
  /** Plain headers. Ignored when `items` or `options.items` is set. */
  readonly tabs = input<readonly string[]>([]);
  readonly items = input<readonly SfTabItem[]>([]);
  readonly selected = input(0);
  readonly overflowMode = input<SfTabOverflowMode>('Scrollable');
  readonly closable = input(false);
  readonly reorder = input(false);
  /** `Left` and `Right` are the vertical orientations. */
  readonly headerPlacement = input<SfTabHeaderPlacement>('Top');
  readonly height = input('auto');
  readonly width = input('100%');
  readonly motion = input<MotionInput>(undefined);
  /** Eases the active tab header. The indicator slide stays on the shell stylesheet. */
  readonly stateMotion = input(false);
  readonly options = input<Partial<TabModel>>({});
  readonly selectedChange = output<number>();
  readonly closed = output<number>();
  readonly reordered = output<number>();

  private readonly host = viewChild(TabComponent);

  protected readonly bound = computed(() => {
    const options = this.options();
    return {
      selected: sfOption(options, 'selectedItem', this.selected()),
      overflowMode: sfOption(options, 'overflowMode', this.overflowMode()),
      closable: sfOption(options, 'showCloseButton', this.closable()),
      reorder: sfOption(options, 'allowDragAndDrop', this.reorder()),
      headerPlacement: sfOption(options, 'headerPlacement', this.headerPlacement()),
      height: sfOption(options, 'height', this.height()),
      width: sfOption(options, 'width', this.width()),
    };
  });

  protected readonly surfaceClass = computed(() =>
    sfSurfaceMotionClass(this.stateMotion(), sfOption(this.options(), 'cssClass', '')),
  );

  protected readonly panes = computed(() => {
    const fromOptions = this.options().items;
    if (fromOptions?.length) return fromOptions.map((item, index) => paneFromModel(item, index));
    if (this.items().length) {
      return this.items().map((item, index) => ({
        key: item.id || `${index}:${item.text}`,
        header: { text: item.text, iconCss: item.iconCss ?? '', iconPosition: item.iconPosition ?? 'Left' },
        content: item.content ?? '',
        template: item.template,
        disabled: item.disabled ?? false,
        cssClass: item.cssClass ?? '',
        id: item.id ?? '',
      }));
    }
    return this.tabs().map((text, index) => ({
      key: `${index}:${text}`,
      header: { text, iconCss: '', iconPosition: 'Left' as const },
      content: '',
      template: undefined as TemplateRef<unknown> | undefined,
      disabled: false,
      cssClass: '',
      id: '',
    }));
  });

  constructor() {
    bindUnboundSfOptions(this.host, this.options, BOUND);
  }

  protected onSelected(args: SelectEventArgs): void {
    this.selectedChange.emit(args.selectedIndex);
  }

  protected onRemoved(args: RemoveEventArgs): void {
    this.closed.emit(args.removedIndex);
  }

  protected onDragged(args: DragEventArgs): void {
    this.reordered.emit(args.index);
  }
}

function paneFromModel(item: TabItemModel, index: number) {
  const text = typeof item.header?.text === 'string' ? item.header.text : '';
  return {
    key: item.id || `${index}:${text}`,
    header: {
      text,
      iconCss: item.header?.iconCss ?? '',
      iconPosition: item.header?.iconPosition || 'Left',
    },
    content: typeof item.content === 'string' ? item.content : '',
    template: undefined as TemplateRef<unknown> | undefined,
    disabled: item.disabled ?? false,
    cssClass: item.cssClass ?? '',
    id: item.id ?? '',
  };
}
