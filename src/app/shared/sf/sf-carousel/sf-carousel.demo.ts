import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CarouselModel } from '@syncfusion/ej2-navigations';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { SfCarouselComponent, SfCarouselSlide } from './sf-carousel';

const SLIDES: SfCarouselSlide[] = [
  { text: 'ภาพรวมรายการ', cssClass: 'sf-slide-a' },
  { text: 'สถานะที่เปิดอยู่', cssClass: 'sf-slide-b' },
  { text: 'งานที่รอตรวจ', cssClass: 'sf-slide-c' },
];

@Component({
  selector: 'app-sf-carousel-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfCarouselComponent],
  template: `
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
  `,
  styles: `
    .fine { margin: 8px 0 0; }
  `,
})
export class SfCarouselCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly slides = SLIDES;
  protected readonly index = signal(0);
  protected readonly options = computed(() => this.ctx.options() as Partial<CarouselModel>);
}
