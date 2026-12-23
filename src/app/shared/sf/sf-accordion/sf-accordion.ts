import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  computed,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { AccordionComponent, AccordionModule } from '@syncfusion/ej2-angular-navigations';
import { AccordionAnimationSettingsModel, AccordionModel, ExpandMode } from '@syncfusion/ej2-navigations';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { bindUnboundSfOptions, sfOption } from '../sf-options';

export interface SfAccordionItem {
  header: string;
  content?: string;
  headerTemplate?: TemplateRef<unknown>;
  contentTemplate?: TemplateRef<unknown>;
  iconCss?: string;
  expanded?: boolean;
  disabled?: boolean;
  visible?: boolean;
  cssClass?: string;
  id?: string;
}

const BOUND = ['expandMode', 'expandedIndices', 'height', 'width', 'items', 'headerTemplate', 'itemTemplate'] as const;

@Component({
  selector: 'app-sf-accordion',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AccordionModule, MotionWrapperComponent, NgTemplateOutlet],
  template: `
    <app-motion-wrapper [config]="motion()" variant="none">
      <ejs-accordion
        [expandMode]="bound().expandMode"
        [expandedIndices]="bound().expandedIndices"
        [height]="bound().height"
        [width]="bound().width"
        [headerTemplate]="bound().headerTemplate"
        [itemTemplate]="bound().itemTemplate"
        (expandedIndicesChange)="onExpanded($event)"
      >
          <e-accordionitems>
            @for (item of panes(); track item.key) {
              <e-accordionitem
                [header]="item.headerView ? undefined : item.header"
                [content]="item.contentView ? undefined : item.content"
                [iconCss]="item.iconCss"
                [expanded]="item.expanded"
                [disabled]="item.disabled"
                [visible]="item.visible"
                [cssClass]="item.cssClass"
                [id]="item.id"
              >
                @if (item.headerView) {
                  <ng-template #header>
                    <ng-container [ngTemplateOutlet]="item.headerView" [ngTemplateOutletContext]="{ $implicit: item }" />
                  </ng-template>
                }
                @if (item.contentView) {
                  <ng-template #content>
                    <ng-container [ngTemplateOutlet]="item.contentView" [ngTemplateOutletContext]="{ $implicit: item }" />
                  </ng-template>
                }
              </e-accordionitem>
            }
          </e-accordionitems>
      </ejs-accordion>
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: block; width: 100%; min-width: 0; }
  `,
})
export class SfAccordionComponent {
  readonly items = input<readonly SfAccordionItem[]>([]);
  readonly expandMode = input<ExpandMode>('Single');
  readonly expandedIndices = model<readonly number[]>([]);
  readonly headerTemplate = input<TemplateRef<unknown> | string | null>(null);
  readonly contentTemplate = input<TemplateRef<unknown> | string | null>(null);
  readonly animation = input<AccordionAnimationSettingsModel | null>(null);
  readonly height = input('auto');
  readonly width = input('100%');
  /** Accordions measure their panels, so entrance motion stays off. */
  readonly motion = input<MotionInput>('none');
  readonly options = input<Partial<AccordionModel>>({});

  private readonly host = viewChild(AccordionComponent);
  private readonly indicesTouched = signal(false);
  private readonly passThrough = computed<Partial<AccordionModel>>(() => {
    const bag: Partial<AccordionModel> = { ...this.options() };
    if (bag.animation === undefined && this.animation()) bag.animation = this.animation() ?? undefined;
    return bag;
  });

  protected readonly bound = computed(() => {
    const options = this.options();
    const indices = sfOption(options, 'expandedIndices', [...this.expandedIndices()]);
    const pinIndices = options.expandedIndices !== undefined || this.indicesTouched() || indices.length > 0;
    // Never bind null: Syncfusion reads `expandedIndices.indexOf` when an item starts expanded and throws.
    const source: readonly { expanded?: boolean }[] = options.items ?? this.items();
    const flagged = source.flatMap((item, index) => (item.expanded ? [index] : []));
    return {
      expandMode: sfOption(options, 'expandMode', this.expandMode()),
      expandedIndices: pinIndices ? [...indices] : flagged,
      height: sfOption(options, 'height', this.height()),
      width: sfOption(options, 'width', this.width()),
      headerTemplate: this.templateString(sfOption(options, 'headerTemplate', this.headerTemplate() ?? undefined)),
      itemTemplate: this.templateString(sfOption(options, 'itemTemplate', this.templateValue(this.contentTemplate()))),
    };
  });

  protected readonly panes = computed(() => {
    const indices = this.bound().expandedIndices;
    const source: SfAccordionItem[] = this.options().items
      ? this.options().items!.map((item) => ({
          header: item.header ?? '',
          content: item.content ?? '',
          iconCss: item.iconCss,
          expanded: item.expanded,
          disabled: item.disabled,
          visible: item.visible,
          cssClass: item.cssClass,
          id: item.id,
        }))
      : [...this.items()];
    return source.map((item, index) => ({
      ...item,
      key: item.id || `${index}:${item.header}`,
      header: item.header,
      content: item.content ?? '',
      iconCss: item.iconCss ?? '',
      expanded: indices ? indices.includes(index) : Boolean(item.expanded),
      disabled: item.disabled ?? false,
      visible: item.visible ?? true,
      cssClass: item.cssClass ?? '',
      id: item.id ?? '',
      headerView: item.headerTemplate ?? this.templateRef(this.headerTemplate()),
      contentView: item.contentTemplate ?? this.templateRef(this.contentTemplate()),
    }));
  });

  constructor() {
    bindUnboundSfOptions(this.host, this.passThrough, BOUND);
  }

  protected onExpanded(value: number[] | { value?: number[] } | null): void {
    const next = Array.isArray(value) ? value : (value?.value ?? []);
    const current = this.expandedIndices();
    if (current.length === next.length && current.every((index, position) => index === next[position])) return;
    this.indicesTouched.set(true);
    this.expandedIndices.set([...next]);
  }

  private templateString(value: unknown): string | undefined {
    return typeof value === 'string' ? value : undefined;
  }

  private templateRef(value: TemplateRef<unknown> | string | null): TemplateRef<unknown> | undefined {
    return value instanceof TemplateRef ? value : undefined;
  }

  private templateValue(value: TemplateRef<unknown> | string | null): string | TemplateRef<unknown> | undefined {
    return value ?? undefined;
  }
}
