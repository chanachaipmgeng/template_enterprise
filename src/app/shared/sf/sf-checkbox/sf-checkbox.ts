import { ChangeDetectionStrategy, Component, effect, input, output, viewChild } from '@angular/core';
import { CheckBoxComponent, CheckBoxModule } from '@syncfusion/ej2-angular-buttons';
import type { CheckBoxModel } from '@syncfusion/ej2-buttons';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { sfPassThrough, sfPickOption } from '../sf-options';

export interface SfCheckboxOptions extends Partial<CheckBoxModel> {
  motion?: MotionInput;
}

const BOUND = ['label', 'checked', 'disabled', 'indeterminate', 'labelPosition', 'cssClass', 'name', 'motion'] as const;

@Component({
  selector: 'app-sf-checkbox',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CheckBoxModule, MotionWrapperComponent],
  template: `
    <app-motion-wrapper [config]="motion()" variant="fade-up">
      <ejs-checkbox
        #box
        [label]="pick('label', label())"
        [checked]="pick('checked', checked())"
        [disabled]="pick('disabled', disabled())"
        [indeterminate]="pick('indeterminate', indeterminate())"
        [labelPosition]="pick('labelPosition', labelPosition())"
        [cssClass]="pick('cssClass', cssClass())"
        [name]="pick('name', name())"
        (change)="onChange($event)"
      />
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: inline-block; }
  `,
})
export class SfCheckboxComponent {
  readonly label = input('');
  readonly checked = input(false);
  readonly disabled = input(false);
  readonly indeterminate = input(false);
  readonly labelPosition = input<'Before' | 'After'>('After');
  readonly cssClass = input('');
  readonly name = input('');
  readonly motion = input<MotionInput>('none');
  readonly options = input<SfCheckboxOptions>({});
  readonly checkedChange = output<boolean>();

  private readonly box = viewChild<CheckBoxComponent>('box');

  constructor() {
    effect(() => {
      sfPassThrough(this.box(), this.options(), BOUND);
    });
  }

  protected pick<K extends keyof CheckBoxModel>(key: K, fallback: CheckBoxModel[K]): CheckBoxModel[K] {
    return sfPickOption(this.options(), key, fallback);
  }

  protected onChange(event: { checked?: boolean }): void {
    this.checkedChange.emit(Boolean(event.checked));
  }
}
