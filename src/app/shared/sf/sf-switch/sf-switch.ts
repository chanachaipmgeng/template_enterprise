import { ChangeDetectionStrategy, Component, computed, effect, input, output, viewChild } from '@angular/core';
import { SwitchComponent, SwitchModule } from '@syncfusion/ej2-angular-buttons';
import type { SwitchModel } from '@syncfusion/ej2-buttons';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { sfPassThrough, sfPickOption } from '../sf-options';

export type SfSwitchSize = 'small' | 'medium' | 'large';

export interface SfSwitchOptions extends Partial<SwitchModel> {
  size?: SfSwitchSize;
  motion?: MotionInput;
}

const BOUND = ['checked', 'onLabel', 'offLabel', 'disabled', 'cssClass', 'name', 'size', 'motion', 'htmlAttributes'] as const;

@Component({
  selector: 'app-sf-switch',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SwitchModule, MotionWrapperComponent],
  template: `
    <app-motion-wrapper [config]="motion()" variant="fade-up">
      <span class="sf-switch" [class.e-bigger]="resolvedSize() === 'large'">
        <ejs-switch
          #box
          [checked]="pick('checked', checked())"
          [onLabel]="pick('onLabel', onLabel())"
          [offLabel]="pick('offLabel', offLabel())"
          [disabled]="pick('disabled', disabled())"
          [cssClass]="css()"
          [name]="pick('name', name())"
          [htmlAttributes]="switchAttrs()"
          (change)="onChange($event)"
        />
      </span>
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: inline-block; }
  `,
})
export class SfSwitchComponent {
  readonly checked = input(false);
  readonly onLabel = input('');
  readonly offLabel = input('');
  readonly disabled = input(false);
  readonly size = input<SfSwitchSize>('medium');
  readonly name = input('');
  readonly ariaLabel = input('');
  readonly cssClass = input('');
  readonly motion = input<MotionInput>('none');
  readonly options = input<SfSwitchOptions>({});
  readonly checkedChange = output<boolean>();

  private readonly box = viewChild<SwitchComponent>('box');

  protected readonly css = computed(() => {
    const extra = this.options().cssClass ?? this.cssClass();
    const small = this.resolvedSize() === 'small' ? 'e-small' : '';
    return [small, extra].filter(Boolean).join(' ');
  });

  constructor() {
    effect(() => {
      sfPassThrough(this.box(), this.options(), BOUND);
    });
  }

  protected pick<K extends keyof SwitchModel>(key: K, fallback: SwitchModel[K]): SwitchModel[K] {
    return sfPickOption(this.options(), key, fallback);
  }

  protected resolvedSize(): SfSwitchSize {
    return this.options().size ?? this.size();
  }

  protected switchAttrs(): Record<string, string> {
    const label = this.ariaLabel().trim();
    return label ? { 'aria-label': label } : {};
  }

  protected onChange(event: { checked?: boolean }): void {
    this.checkedChange.emit(Boolean(event.checked));
  }
}
