import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import type { CheckBoxModel } from '@syncfusion/ej2-buttons';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { SfCheckboxComponent, SfCheckboxOptions } from './sf-checkbox';

export interface SfCheckboxItem {
  value: string;
  label: string;
  disabled?: boolean;
}

@Component({
  selector: 'app-sf-checkbox-group',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfCheckboxComponent, MotionWrapperComponent],
  template: `
    <app-motion-wrapper [config]="motion()" variant="fade-up">
      <div class="sf-choice-group" [attr.data-orient]="orientation()" role="group">
        @for (item of items(); track item.value) {
          <app-sf-checkbox
            [label]="item.label"
            [checked]="selected(item.value)"
            [disabled]="disabled() || item.disabled === true"
            [labelPosition]="labelPosition()"
            [name]="name()"
            [options]="itemOptions()"
            motion="none"
            (checkedChange)="onItem(item.value, $event)"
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
export class SfCheckboxGroupComponent {
  readonly items = input<readonly SfCheckboxItem[]>([]);
  readonly value = input<readonly string[]>([]);
  readonly name = input('');
  readonly orientation = input<'horizontal' | 'vertical'>('vertical');
  readonly labelPosition = input<'Before' | 'After'>('After');
  readonly disabled = input(false);
  readonly motion = input<MotionInput>('none');
  readonly options = input<SfCheckboxOptions>({});
  readonly valueChange = output<string[]>();

  protected itemOptions(): Partial<CheckBoxModel> {
    const rest = { ...this.options() };
    delete rest.indeterminate;
    delete rest.checked;
    delete rest.label;
    return rest;
  }

  protected selected(value: string): boolean {
    return this.value().includes(value);
  }

  protected onItem(value: string, checked: boolean): void {
    const next = new Set(this.value());
    if (checked) next.add(value);
    else next.delete(value);
    this.valueChange.emit([...next]);
  }
}
