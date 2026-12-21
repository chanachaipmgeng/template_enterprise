import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  computed,
  input,
  model,
  viewChild,
} from '@angular/core';
import { CarouselComponent, CarouselModule } from '@syncfusion/ej2-angular-navigations';
import {
  CarouselButtonVisibility,
  CarouselIndicatorsType,
  CarouselModel,
} from '@syncfusion/ej2-navigations';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { bindUnboundSfOptions, sfOption } from '../sf-options';

export interface SfCarouselSlide {
  text?: string;
  template?: TemplateRef<unknown>;
  /** String template or element id, passed through to the carousel item. */
  templateText?: string;
  cssClass?: string;
  interval?: number;
  htmlAttributes?: Record<string, string>;
}

const BOUND = [
  'autoPlay',
  'interval',
  'loop',
  'indicatorsType',
  'buttonsVisibility',
  'enableTouchSwipe',
  'showIndicators',
  'showPlayButton',
  'selectedIndex',
  'height',
  'width',
  'items',
] as const;

@Component({
  selector: 'app-sf-carousel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CarouselModule, MotionWrapperComponent, NgTemplateOutlet],
  template: `
    <app-motion-wrapper [config]="motion()" variant="none">
      <ejs-carousel
        [autoPlay]="bound().autoPlay"
        [interval]="bound().interval"
        [loop]="bound().loop"
        [indicatorsType]="bound().indicatorsType"
        [buttonsVisibility]="bound().buttonsVisibility"
        [enableTouchSwipe]="bound().swipe"
        [showIndicators]="bound().showIndicators"
        [showPlayButton]="bound().showPlayButton"
        [selectedIndex]="bound().selectedIndex"
        [height]="bound().height"
        [width]="bound().width"
        (selectedIndexChange)="onIndex($event)"
      >
          <e-carousel-items>
            @for (slide of slides(); track slide.key) {
              <e-carousel-item
                [cssClass]="slide.cssClass"
                [interval]="slide.interval"
                [htmlAttributes]="slide.htmlAttributes"
                [template]="slide.templateText"
              >
                @if (!slide.templateText) {
                  <ng-template #template>
                    @if (slide.template) {
                      <ng-container [ngTemplateOutlet]="slide.template" [ngTemplateOutletContext]="{ $implicit: slide }" />
                    } @else {
                      <div class="sf-carousel__slide">{{ slide.text }}</div>
                    }
                  </ng-template>
                }
              </e-carousel-item>
            }
          </e-carousel-items>
      </ejs-carousel>
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: block; width: 100%; min-width: 0; }
    .sf-carousel__slide {
      display: grid;
      place-items: center;
      height: 100%;
      padding: var(--space-4);
    }
  `,
})
export class SfCarouselComponent {
  readonly items = input<readonly SfCarouselSlide[]>([]);
  readonly autoPlay = input(false);
  readonly interval = input(3000);
  readonly loop = input(true);
  readonly indicatorsType = input<CarouselIndicatorsType>('Default');
  readonly buttonsVisibility = input<CarouselButtonVisibility>('Visible');
  readonly swipe = input(true);
  readonly showIndicators = input(true);
  readonly showPlayButton = input(false);
  readonly selectedIndex = model(0);
  readonly height = input('240px');
  readonly width = input('100%');
  /** Slides measure their frame, so entrance motion stays off. */
  readonly motion = input<MotionInput>('none');
  readonly options = input<Partial<CarouselModel>>({});

  private readonly host = viewChild(CarouselComponent);

  protected readonly bound = computed(() => {
    const options = this.options();
    return {
      autoPlay: sfOption(options, 'autoPlay', this.autoPlay()),
      interval: sfOption(options, 'interval', this.interval()),
      loop: sfOption(options, 'loop', this.loop()),
      indicatorsType: sfOption(options, 'indicatorsType', this.indicatorsType()),
      buttonsVisibility: sfOption(options, 'buttonsVisibility', this.buttonsVisibility()),
      swipe: sfOption(options, 'enableTouchSwipe', this.swipe()),
      showIndicators: sfOption(options, 'showIndicators', this.showIndicators()),
      showPlayButton: sfOption(options, 'showPlayButton', this.showPlayButton()),
      selectedIndex: sfOption(options, 'selectedIndex', this.selectedIndex()),
      height: sfOption(options, 'height', this.height()),
      width: sfOption(options, 'width', this.width()),
    };
  });

  protected readonly slides = computed(() => {
    const fromOptions = this.options().items;
    if (fromOptions) {
      return fromOptions.map((item, index) => ({
        key: String(index),
        text: '',
        template: undefined as TemplateRef<unknown> | undefined,
        templateText: typeof item.template === 'string' || typeof item.template === 'function' ? item.template : undefined,
        cssClass: item.cssClass ?? '',
        interval: item.interval,
        htmlAttributes: item.htmlAttributes,
      }));
    }
    return this.items().map((slide, index) => ({
      ...slide,
      key: `${index}:${slide.text ?? ''}`,
      cssClass: slide.cssClass ?? '',
      templateText: slide.templateText,
      htmlAttributes: slide.htmlAttributes,
    }));
  });

  constructor() {
    bindUnboundSfOptions(this.host, this.options, BOUND);
  }

  protected onIndex(value: number | { value?: number } | null): void {
    const next = typeof value === 'number' ? value : (value?.value ?? 0);
    if (this.selectedIndex() !== next) this.selectedIndex.set(next);
  }
}
