import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CarouselModel } from '@syncfusion/ej2-navigations';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { SfCarouselComponent, SfCarouselSlide } from './sf-carousel';

const SLIDES: SfCarouselSlide[] = [
  { text: 'ภาพรวมรายการ', cssClass: 'sf-slide-a' },
  { text: 'สถานะที่เปิดอยู่', cssClass: 'sf-slide-b' },
  { text: 'งานที่รอตรวจ', cssClass: 'sf-slide-c' },
];

@Component({
  selector: 'app-sf-carousel-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfCarouselComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="วนลูป">
        <app-sf-carousel
          [items]="slides"
          [selectedIndex]="index()"
          [loop]="true"
          [swipe]="true"
          height="180px"
          motion="none"
          [options]="options()"
          (selectedIndexChange)="index.set($event)"
        />
        <p class="fine">สไลด์: {{ index() + 1 }} / {{ slides.length }}</p>
      </app-catalog-variant>
      <app-catalog-variant label="เลขสไลด์">
        <app-sf-carousel [items]="slides" indicatorsType="Fraction" [loop]="false" height="180px" motion="none" />
      </app-catalog-variant>
      <app-catalog-variant label="ซ่อนปุ่ม">
        <app-sf-carousel
          [items]="slides"
          buttonsVisibility="Hidden"
          indicatorsType="Dynamic"
          [showIndicators]="true"
          height="180px"
          motion="none"
        />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    .fine { margin: var(--space-2) 0 0; }
  `,
})
export class SfCarouselCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly slides = SLIDES;
  protected readonly index = signal(0);
  protected readonly options = computed(() => this.ctx.options() as Partial<CarouselModel>);
}
