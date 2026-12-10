import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { sfCatalogOptions } from '../sf-demo';
import { SfColorPickerComponent, SfColorPickerOptions } from './sf-color-picker';

const PRESETS: { [key: string]: string[] } = {
  Brand: ['#1b6ef3', '#0f9d58', '#f9ab00', '#d93025', '#202124', '#5f6368'],
};

@Component({
  selector: 'app-sf-color-picker-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfColorPickerComponent],
  template: `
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
  `,
  styles: `
    .row { display: flex; align-items: center; gap: 12px; }
    .swatch { width: 28px; height: 28px; border-radius: 8px; border: 1px solid var(--border-glass); }
    .fine { font-variant-numeric: tabular-nums; }
  `,
})
export class SfColorPickerDemo {
  protected readonly options = sfCatalogOptions<SfColorPickerOptions>();
  protected readonly presets = PRESETS;
  protected readonly color = signal('#1b6ef3');
}
