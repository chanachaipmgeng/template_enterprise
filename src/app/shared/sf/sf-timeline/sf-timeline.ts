import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  EmbeddedViewRef,
  TemplateRef,
  ViewContainerRef,
  computed,
  inject,
  input,
} from '@angular/core';
import { TimelineModule } from '@syncfusion/ej2-angular-layouts';
import { TimelineAlign, TimelineItemModel, TimelineModel, TimelineOrientation, TimelineRenderingEventArgs } from '@syncfusion/ej2-layouts';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';

export type SfTimelineOrientation = 'Horizontal' | 'Vertical';
export type SfTimelineAlign = 'Before' | 'After' | 'Alternate' | 'AlternateReverse';

export interface SfTimelineItem {
  content?: string;
  oppositeContent?: string;
  /** Icon or image classes drawn in the dot, for example `e-icons e-check`. */
  dotCss?: string;
  disabled?: boolean;
  cssClass?: string;
}

export interface SfTimelineDotContext {
  $implicit: TimelineItemModel | undefined;
  index: number;
}

export interface SfTimelineOptions extends Partial<TimelineModel> {
  motion?: MotionInput;
}

@Component({
  selector: 'app-sf-timeline',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TimelineModule, MotionWrapperComponent, NgTemplateOutlet],
  template: `
    <app-motion-wrapper [config]="options().motion ?? motion()" variant="none">
      <ejs-timeline
        [items]="resolvedItems()"
        [orientation]="resolvedOrientation()"
        [align]="resolvedAlign()"
        [reverse]="resolvedReverse()"
        [cssClass]="options().cssClass ?? cssClass()"
        [enablePersistence]="options().enablePersistence ?? false"
        (beforeItemRender)="paintDot($event)"
      >
        @if (contentTemplate(); as tpl) {
          <ng-template #template let-item>
            <ng-container *ngTemplateOutlet="tpl; context: { $implicit: item }" />
          </ng-template>
        }
        @if (oppositeTemplate(); as tpl) {
          <ng-template #oppositeContent let-item>
            <ng-container *ngTemplateOutlet="tpl; context: { $implicit: item }" />
          </ng-template>
        }
      </ejs-timeline>
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: block; width: 100%; min-width: 0; }
  `,
})
export class SfTimelineComponent {
  private readonly views = inject(ViewContainerRef);
  private readonly dotViews: EmbeddedViewRef<SfTimelineDotContext>[] = [];

  readonly items = input<readonly SfTimelineItem[]>([]);
  readonly orientation = input<SfTimelineOrientation>('Vertical');
  readonly align = input<SfTimelineAlign>('After');
  readonly reverse = input(false);
  readonly cssClass = input('');
  readonly contentTemplate = input<TemplateRef<{ $implicit: unknown }> | undefined>(undefined);
  readonly oppositeTemplate = input<TemplateRef<{ $implicit: unknown }> | undefined>(undefined);
  readonly dotTemplate = input<TemplateRef<SfTimelineDotContext> | undefined>(undefined);
  /** The connector line lays itself out, so the entrance motion stays off. */
  readonly motion = input<MotionInput>('none');
  readonly options = input<SfTimelineOptions>({});

  constructor() {
    inject(DestroyRef).onDestroy(() => this.clearDotViews());
  }

  protected readonly resolvedItems = computed(() => this.options().items ?? [...this.items()]);
  protected readonly resolvedOrientation = computed(
    () => (this.options().orientation ?? this.orientation()) as TimelineOrientation,
  );
  protected readonly resolvedAlign = computed(
    () => (this.options().align ?? this.align()) as TimelineAlign,
  );
  protected readonly resolvedReverse = computed(() => this.options().reverse ?? this.reverse());

  protected paintDot(args: TimelineRenderingEventArgs): void {
    if (args.index === 0) this.clearDotViews();
    const template = this.dotTemplate();
    if (!template || !args.element) return;
    const dot = args.element.querySelector('.e-dot');
    if (!(dot instanceof HTMLElement)) return;
    const view = this.views.createEmbeddedView(template, {
      $implicit: this.resolvedItems()[args.index],
      index: args.index,
    });
    this.dotViews.push(view);
    view.detectChanges();
    dot.replaceChildren();
    for (const node of view.rootNodes) {
      if (node instanceof Node) dot.appendChild(node);
    }
  }

  private clearDotViews(): void {
    for (const view of this.dotViews) view.destroy();
    this.dotViews.length = 0;
  }
}
