import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RadioButtonModule } from '@syncfusion/ej2-angular-buttons';
import type { RadioButtonModel } from '@syncfusion/ej2-buttons';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { sfPickOption } from '../sf-options';

export interface SfRadioItem {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SfRadioGroupOptions extends Partial<RadioButtonModel> {
  orientation?: 'horizontal' | 'vertical';
  motion?: MotionInput;
}

let nextRadioGroup = 0;

@Component({
  selector: 'app-sf-radio-group',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RadioButtonModule, MotionWrapperComponent],
  template: `
    <app-motion-wrapper [config]="motion()" variant="fade-up">
      <div class="sf-choice-group" [attr.data-orient]="resolvedOrientation()" role="radiogroup">
        @for (item of items(); track item.value) {
          <ejs-radiobutton
            [label]="item.label"
            [name]="groupName()"
            [value]="item.value"
            [checked]="value() === item.value"
            [disabled]="disabled() || item.disabled === true"
            [labelPosition]="pick('labelPosition', labelPosition())"
            [cssClass]="pick('cssClass', cssClass())"
            (change)="onChange(item.value, $event)"
          />
        }
      </div>
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: block; }
    .sf-choice-group { display: flex; flex-direction: column; gap: var(--space-2); }
    .sf-choice-group[data-orient='horizontal'] { flex-direction: row; flex-wrap: wrap; gap: var(--space-4); }
  `,
})
export class SfRadioGroupComponent {
  readonly items = input<readonly SfRadioItem[]>([]);
  readonly value = input<string | null>(null);
  readonly name = input('');
  readonly orientation = input<'horizontal' | 'vertical'>('vertical');
  readonly labelPosition = input<'Before' | 'After'>('After');
  readonly disabled = input(false);
  readonly cssClass = input('');
  readonly motion = input<MotionInput>('none');
  readonly options = input<SfRadioGroupOptions>({});
  readonly valueChange = output<string>();

  private readonly autoName = `sf-radio-${++nextRadioGroup}`;

  protected groupName(): string {
    return this.options().name || this.name() || this.autoName;
  }

  protected resolvedOrientation(): 'horizontal' | 'vertical' {
    return this.options().orientation ?? this.orientation();
  }

  protected pick<K extends keyof RadioButtonModel>(key: K, fallback: RadioButtonModel[K]): RadioButtonModel[K] {
    return sfPickOption(this.options(), key, fallback);
  }

  protected onChange(value: string, event: { value?: string | null }): void {
    this.valueChange.emit(event.value || value);
  }
}
