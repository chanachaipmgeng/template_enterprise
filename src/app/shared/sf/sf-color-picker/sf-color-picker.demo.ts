import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { sfCatalogOptions } from '../sf-demo';
import { SfColorPickerComponent, SfColorPickerOptions } from './sf-color-picker';

const PRESETS: { [key: string]: string[] } = {
  Brand: ['#1b6ef3', '#0f9d58', '#f9ab00', '#d93025', '#202124', '#5f6368'],
};

@Component({
  selector: 'app-sf-color-picker-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfColorPickerComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="ปกติ">
        <div class="row">
          <app-sf-color-picker
            [value]="color()"
            [presetColors]="presets"
            [options]="options()"
            (valueChange)="color.set($event)"
          />
          <span class="swatch" [style.background]="color()"></span>
          <span class="fine">{{ color() }}</span>
        </div>
      </app-catalog-variant>
      <app-catalog-variant label="จานสีในบรรทัด">
        <app-sf-color-picker
          mode="Palette"
          [inline]="true"
          [presetColors]="presets"
          [value]="palette()"
          [opacity]="false"
          [modeSwitcher]="false"
          [showButtons]="false"
          (valueChange)="palette.set($event)"
        />
      </app-catalog-variant>
      <app-catalog-variant label="ปุ่มจานสี">
        <div class="row">
          <app-sf-color-picker
            mode="Palette"
            [presetColors]="presets"
            [value]="swatch()"
            [inline]="false"
            (valueChange)="swatch.set($event)"
          />
          <span class="swatch" [style.background]="swatch()"></span>
        </div>
      </app-catalog-variant>
      <app-catalog-variant label="ปิดใช้">
        <div class="row">
          <app-sf-color-picker value="#5f6368" [disabled]="true" />
          <span class="swatch" style="background: #5f6368"></span>
        </div>
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    .row { display: flex; align-items: center; gap: var(--space-3); }
    .swatch { width: 28px; height: 28px; border-radius: var(--radius-xs); border: 1px solid var(--border-glass); }
    .fine { font-variant-numeric: tabular-nums; color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class SfColorPickerDemo {
  protected readonly options = sfCatalogOptions<SfColorPickerOptions>();
  protected readonly presets = PRESETS;
  protected readonly color = signal('#1b6ef3');
  protected readonly palette = signal('#0f9d58');
  protected readonly swatch = signal('#d93025');
}
