import { ChangeDetectionStrategy, Component, effect, input, output, viewChild } from '@angular/core';
import { SignatureComponent, SignatureModule } from '@syncfusion/ej2-angular-inputs';
import type { SignatureFileType, SignatureModel } from '@syncfusion/ej2-inputs';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { sfPassThrough, sfPickOption } from '../sf-options';

export type SfSignatureFormat = SignatureFileType;

export interface SfSignatureOptions extends Partial<SignatureModel> {
  motion?: MotionInput;
}

const BOUND = [
  'strokeColor',
  'minStrokeWidth',
  'maxStrokeWidth',
  'backgroundColor',
  'backgroundImage',
  'disabled',
  'isReadOnly',
  'saveWithBackground',
  'motion',
] as const;

@Component({
  selector: 'app-sf-signature',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SignatureModule, MotionWrapperComponent],
  template: `
    <app-motion-wrapper [config]="motion()" variant="none">
      <canvas
        #pad
        ejs-signature
        [strokeColor]="pick('strokeColor', strokeColor())"
        [minStrokeWidth]="resolvedMin()"
        [maxStrokeWidth]="resolvedMax()"
        [backgroundColor]="pick('backgroundColor', backgroundColor())"
        [disabled]="pick('disabled', disabled())"
        [isReadOnly]="pick('isReadOnly', readonly())"
        [saveWithBackground]="pick('saveWithBackground', saveWithBackground())"
        (change)="changed.emit()"
      ></canvas>
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: block; width: 100%; }
    canvas {
      width: 100%;
      height: 180px;
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-sm);
      touch-action: none;
    }
  `,
})
export class SfSignatureComponent {
  readonly strokeColor = input('#202124');
  readonly strokeWidth = input(2);
  readonly minStrokeWidth = input<number | undefined>(undefined);
  readonly maxStrokeWidth = input<number | undefined>(undefined);
  readonly backgroundColor = input('#ffffff');
  readonly disabled = input(false);
  readonly readonly = input(false);
  readonly saveWithBackground = input(true);
  readonly motion = input<MotionInput>('none');
  readonly options = input<SfSignatureOptions>({});
  readonly changed = output<void>();
  readonly exported = output<string>();

  private readonly pad = viewChild(SignatureComponent);

  constructor() {
    effect(() => {
      sfPassThrough(this.pad(), this.options(), BOUND);
    });
  }

  protected pick<K extends keyof SignatureModel>(key: K, fallback: SignatureModel[K]): SignatureModel[K] {
    return sfPickOption(this.options(), key, fallback);
  }

  protected resolvedMin(): number {
    return this.options().minStrokeWidth ?? this.minStrokeWidth() ?? this.strokeWidth();
  }

  protected resolvedMax(): number {
    return this.options().maxStrokeWidth ?? this.maxStrokeWidth() ?? Math.max(this.strokeWidth(), this.resolvedMin());
  }

  undo(): void {
    this.pad()?.undo();
  }

  redo(): void {
    this.pad()?.redo();
  }

  clear(): void {
    this.pad()?.clear();
    this.changed.emit();
  }

  exportImage(type: SfSignatureFormat = 'Png'): string {
    const data = this.pad()?.getSignature(type) ?? '';
    this.exported.emit(data);
    return data;
  }
}
