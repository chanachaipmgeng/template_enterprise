import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { sfCatalogOptions } from '../sf-demo';
import { SfSliderComponent, SfSliderOptions } from './sf-slider';

@Component({
  selector: 'app-sf-slider-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfSliderComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="หลัก">
        <div class="track">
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
        </div>
        <p class="fine">ค่า: {{ label() }}</p>
      </app-catalog-variant>
      <app-catalog-variant label="ช่วง">
        <div class="track">
          <app-sf-slider
            type="Range"
            [value]="range()"
            [min]="0"
            [max]="100"
            [step]="5"
            [ticks]="true"
            [tooltip]="true"
            (valueChange)="onRange($event)"
          />
        </div>
        <p class="fine">ช่วง: {{ range().join(' – ') }}</p>
      </app-catalog-variant>
      <app-catalog-variant label="แนวตั้ง">
        <app-sf-slider
          orientation="Vertical"
          [value]="vertical()"
          [min]="0"
          [max]="100"
          [step]="5"
          [ticks]="true"
          [tooltip]="true"
          (valueChange)="onVertical($event)"
        />
      </app-catalog-variant>
      <app-catalog-variant label="ปิดใช้">
        <div class="track">
          <app-sf-slider [value]="60" [min]="0" [max]="100" [step]="5" [ticks]="true" [disabled]="true" />
        </div>
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    .track { max-width: 420px; }
    .fine { margin: var(--space-2) 0 0; color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class SfSliderDemo {
  protected readonly options = sfCatalogOptions<SfSliderOptions>();
  protected readonly value = signal<number | number[]>(40);
  protected readonly label = signal('40');
  protected readonly range = signal<number[]>([20, 80]);
  protected readonly vertical = signal(55);

  protected onValue(next: number | number[]): void {
    this.value.set(next);
    this.label.set(Array.isArray(next) ? next.join(' – ') : String(next));
  }

  protected onRange(next: number | number[]): void {
    this.range.set(Array.isArray(next) ? [...next] : [0, next]);
  }

  protected onVertical(next: number | number[]): void {
    this.vertical.set(Array.isArray(next) ? (next[0] ?? 0) : next);
  }
}
