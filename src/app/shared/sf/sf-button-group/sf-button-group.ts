import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';

export type SfButtonGroupMode = 'single' | 'multiple';
export type SfButtonGroupOrientation = 'horizontal' | 'vertical';
export type SfButtonGroupValue = string | readonly string[] | null;

export interface SfButtonGroupItem {
  value: string;
  text?: string;
  iconCss?: string;
  disabled?: boolean;
}

/**
 * CSS button group (`e-btn-group`). ej2-angular-buttons has no ButtonGroup component.
 * The layout rules ship in the splitbuttons theme, which this app already bundles.
 */
export interface SfButtonGroupOptions {
  mode?: SfButtonGroupMode;
  orientation?: SfButtonGroupOrientation;
  iconOnly?: boolean;
  cssClass?: string;
  disabled?: boolean;
  motion?: MotionInput;
}

let nextButtonGroupId = 0;

@Component({
  selector: 'app-sf-button-group',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MotionWrapperComponent],
  template: `
    <app-motion-wrapper [config]="resolvedMotion()" variant="none">
      <div
        class="e-btn-group"
        role="group"
        [class.e-vertical]="resolvedVertical()"
      >
        @for (item of items(); track item.value; let index = $index) {
          <input
            [id]="inputId(index)"
            [type]="resolvedMultiple() ? 'checkbox' : 'radio'"
            [name]="groupName"
            [value]="item.value"
            [checked]="isSelected(item.value)"
            [disabled]="itemDisabled(item)"
            [attr.aria-label]="item.text || item.value"
            (change)="onItemChange(item.value, $event)"
          />
          <label [class]="itemClass(item)" [attr.for]="inputId(index)">
            @if (item.iconCss) {
              <span class="e-btn-icon {{ item.iconCss }}"></span>
            }
            @if (!resolvedIconOnly() || !item.iconCss) {
              <span>{{ item.text || item.value }}</span>
            }
          </label>
        }
      </div>
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: inline-block; max-width: 100%; vertical-align: middle; }
    :host ::ng-deep app-motion-wrapper,
    :host ::ng-deep .motion-wrap {
      display: inline-flex;
      height: auto;
      width: auto;
    }
  `,
})
export class SfButtonGroupComponent {
  readonly items = input<readonly SfButtonGroupItem[]>([]);
  readonly value = model<SfButtonGroupValue>(null);
  readonly mode = input<SfButtonGroupMode>('single');
  readonly orientation = input<SfButtonGroupOrientation>('horizontal');
  readonly iconOnly = input(false);
  readonly disabled = input(false);
  readonly cssClass = input('');
  readonly motion = input<MotionInput>('none');
  readonly options = input<SfButtonGroupOptions>({});

  private readonly uid = ++nextButtonGroupId;
  protected readonly groupName = `sf-btn-group-${this.uid}`;

  protected readonly resolvedMultiple = computed(() => (this.options().mode ?? this.mode()) === 'multiple');
  protected readonly resolvedVertical = computed(() => (this.options().orientation ?? this.orientation()) === 'vertical');
  protected readonly resolvedIconOnly = computed(() => this.options().iconOnly ?? this.iconOnly());
  protected readonly resolvedMotion = computed(() => this.options().motion ?? this.motion());

  protected inputId(index: number): string {
    return `${this.groupName}-${index}`;
  }

  protected itemClass(item: SfButtonGroupItem): string {
    const parts = ['e-btn'];
    if (this.resolvedIconOnly() && item.iconCss) parts.push('e-icon-btn');
    const extra = this.options().cssClass ?? this.cssClass();
    if (extra) parts.push(extra);
    return parts.join(' ');
  }

  protected itemDisabled(item: SfButtonGroupItem): boolean {
    return (this.options().disabled ?? this.disabled()) || Boolean(item.disabled);
  }

  protected isSelected(id: string): boolean {
    const value = this.value();
    if (typeof value === 'string') return value === id;
    if (value == null) return false;
    return value.includes(id);
  }

  protected onItemChange(id: string, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    if (this.resolvedMultiple()) {
      const current = selectedMany(this.value()).filter((item) => item !== id);
      this.value.set(checked ? [...current, id] : current);
      return;
    }
    if (checked) this.value.set(id);
  }
}

function selectedMany(value: SfButtonGroupValue): string[] {
  if (typeof value === 'string') return [value];
  if (value == null) return [];
  return [...value];
}
