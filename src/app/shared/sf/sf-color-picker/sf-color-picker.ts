import { ChangeDetectionStrategy, Component, effect, input, output, viewChild } from '@angular/core';
import { ColorPickerComponent, ColorPickerModule } from '@syncfusion/ej2-angular-inputs';
import type { ColorPickerMode, ColorPickerModel } from '@syncfusion/ej2-inputs';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { sfPassThrough, sfPickOption } from '../sf-options';

export interface SfColorPickerOptions extends Partial<ColorPickerModel> {
  motion?: MotionInput;
}

const BOUND = [
  'value',
  'mode',
  'inline',
  'presetColors',
  'enableOpacity',
  'noColor',
  'disabled',
  'cssClass',
  'modeSwitcher',
  'showButtons',
  'motion',
] as const;

@Component({
  selector: 'app-sf-color-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ColorPickerModule, MotionWrapperComponent],
  template: `
    <app-motion-wrapper [config]="motion()" variant="none">
      <input
        #box
        ejs-colorpicker
        type="color"
        [value]="pick('value', value())"
        [mode]="pick('mode', mode())"
        [inline]="pick('inline', inline())"
        [presetColors]="pick('presetColors', presetColors())"
        [enableOpacity]="pick('enableOpacity', opacity())"
        [noColor]="pick('noColor', noColor())"
        [disabled]="pick('disabled', disabled())"
        [cssClass]="pick('cssClass', cssClass())"
        [modeSwitcher]="pick('modeSwitcher', modeSwitcher())"
        [showButtons]="pick('showButtons', showButtons())"
        (change)="onChange($event)"
      />
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: block; }
  `,
})
export class SfColorPickerComponent {
  readonly value = input('#1b6ef3');
  readonly mode = input<ColorPickerMode>('Picker');
  readonly inline = input(false);
  readonly presetColors = input<{ [key: string]: string[] } | undefined>(undefined);
  readonly opacity = input(true);
  readonly noColor = input(false);
  readonly disabled = input(false);
  readonly modeSwitcher = input(true);
  readonly showButtons = input(true);
  readonly cssClass = input('');
  readonly motion = input<MotionInput>('none');
  readonly options = input<SfColorPickerOptions>({});
  readonly valueChange = output<string>();

  private readonly box = viewChild(ColorPickerComponent);

  constructor() {
    effect(() => {
      sfPassThrough(this.box(), this.options(), BOUND);
    });
  }

  protected pick<K extends keyof ColorPickerModel>(key: K, fallback: ColorPickerModel[K]): ColorPickerModel[K] {
    return sfPickOption(this.options(), key, fallback);
  }

  protected onChange(event: { value?: string | null }): void {
    if (event.value) this.valueChange.emit(event.value);
  }
}
