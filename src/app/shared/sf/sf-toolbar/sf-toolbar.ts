import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, TemplateRef, computed, input, output, viewChild } from '@angular/core';
import { ToolbarComponent, ToolbarModule } from '@syncfusion/ej2-angular-navigations';
import { ClickEventArgs, ItemAlign, ItemModel, OverflowMode, ToolbarModel } from '@syncfusion/ej2-navigations';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { bindUnboundSfOptions, sfOption } from '../sf-options';

export interface SfToolbarItem {
  id?: string;
  text?: string;
  type?: 'Button' | 'Separator' | 'Input';
  prefixIcon?: string;
  suffixIcon?: string;
  align?: ItemAlign;
  tooltipText?: string;
  disabled?: boolean;
  visible?: boolean;
  cssClass?: string;
  overflow?: 'Show' | 'Hide' | 'None';
  template?: TemplateRef<unknown> | string;
  width?: string | number;
}

const BOUND = ['overflowMode', 'width', 'height', 'items', 'scrollStep'] as const;

@Component({
  selector: 'app-sf-toolbar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ToolbarModule, MotionWrapperComponent, NgTemplateOutlet],
  template: `
    <app-motion-wrapper [config]="motion()" variant="none">
      <ejs-toolbar
        [overflowMode]="bound().overflowMode"
        [width]="bound().width"
        [height]="bound().height"
        [scrollStep]="bound().scrollStep"
        (clicked)="clicked.emit($event)"
      >
        <e-items>
          @for (item of itemsView(); track item.key) {
            <e-item
              [id]="item.id"
              [text]="item.text"
              [type]="item.type"
              [prefixIcon]="item.prefixIcon"
              [suffixIcon]="item.suffixIcon"
              [align]="item.align"
              [tooltipText]="item.tooltipText"
              [disabled]="item.disabled"
              [visible]="item.visible"
              [cssClass]="item.cssClass"
              [overflow]="item.overflow"
              [width]="item.width"
              [template]="item.templateText"
            >
              @if (item.templateView) {
                <ng-template #template>
                  <ng-container [ngTemplateOutlet]="item.templateView" [ngTemplateOutletContext]="{ $implicit: item }" />
                </ng-template>
              }
            </e-item>
          }
        </e-items>
      </ejs-toolbar>
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: block; width: 100%; min-width: 0; }
    :host ::ng-deep app-motion-wrapper { height: auto; display: block; }
  `,
})
export class SfToolbarComponent {
  readonly items = input<readonly SfToolbarItem[]>([]);
  readonly overflowMode = input<OverflowMode>('Scrollable');
  /** Applied to items that do not set their own align. */
  readonly align = input<ItemAlign>('Left');
  readonly width = input('100%');
  readonly height = input('auto');
  readonly scrollStep = input<number | null>(null);
  readonly motion = input<MotionInput>('none');
  readonly options = input<Partial<ToolbarModel>>({});
  readonly clicked = output<ClickEventArgs>();

  private readonly host = viewChild(ToolbarComponent);

  protected readonly bound = computed(() => {
    const options = this.options();
    return {
      overflowMode: sfOption(options, 'overflowMode', this.overflowMode()),
      width: sfOption(options, 'width', this.width()),
      height: sfOption(options, 'height', this.height()),
      scrollStep: sfOption(options, 'scrollStep', this.scrollStep() ?? undefined),
    };
  });

  protected readonly itemsView = computed(() => {
    const align = this.align();
    const source = this.options().items ?? this.items();
    return source.map((item, index) => toItem(item, index, align));
  });

  constructor() {
    bindUnboundSfOptions(this.host, this.options, BOUND);
  }
}

function toItem(item: SfToolbarItem | ItemModel, index: number, align: ItemAlign) {
  const template = 'template' in item ? item.template : undefined;
  return {
    key: item.id || `${index}:${item.text ?? ''}`,
    id: item.id ?? '',
    text: item.text ?? '',
    type: item.type ?? 'Button',
    prefixIcon: item.prefixIcon ?? '',
    suffixIcon: item.suffixIcon ?? '',
    align: item.align ?? align,
    tooltipText: item.tooltipText ?? '',
    disabled: item.disabled ?? false,
    visible: item.visible ?? true,
    cssClass: item.cssClass ?? '',
    overflow: item.overflow ?? 'None',
    width: item.width ?? 'auto',
    templateText: template instanceof TemplateRef ? undefined : template,
    templateView: template instanceof TemplateRef ? template : undefined,
  };
}
