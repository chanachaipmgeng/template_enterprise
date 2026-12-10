import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { sfCatalogOptions } from '../sf-demo';
import { SfSliderComponent, SfSliderOptions } from './sf-slider';

@Component({
  selector: 'app-sf-slider-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfSliderComponent],
  template: `
    <app-sf-slider
      [value]="value()"
      [min]="0"
      [max]="100"
      [step]="5"
      [ticks]="true"
      [tooltip]="true"
      [options]="options()"
      (valueChange)="onValue($event)"
    />
    <p class="fine">ค่า: {{ label() }}</p>
  `,
  styles: `
    :host { display: block; max-width: 420px; }
    .fine { margin: 8px 0 0; }
  `,
})
export class SfSliderDemo {
  protected readonly options = sfCatalogOptions<SfSliderOptions>();
  protected readonly value = signal<number | number[]>(40);
  protected readonly label = signal('40');

  protected onValue(next: number | number[]): void {
    this.value.set(next);
    this.label.set(Array.isArray(next) ? next.join(' – ') : String(next));
  }
}
