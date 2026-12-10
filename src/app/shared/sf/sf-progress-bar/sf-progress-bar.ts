import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import {
  AnimationModel,
  FontModel,
  IProgressValueEventArgs,
  ModeType,
  ProgressAnnotationService,
  ProgressBarModel,
  ProgressBarModule,
  ProgressTheme,
  ProgressTooltipService,
  ProgressType,
} from '@syncfusion/ej2-angular-progressbar';
import { ThemeService } from '../../../core/theme.service';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';

export type SfProgressKind = 'Linear' | 'Circular' | 'SemiCircular';
export type SfProgressTone = ModeType;

export const SF_PROGRESS_TOOLTIP_PROVIDERS = [ProgressTooltipService];
export const SF_PROGRESS_ANNOTATION_PROVIDERS = [ProgressAnnotationService];

let progressSeq = 0;

@Component({
  selector: 'app-sf-progress-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ProgressBarModule, MotionWrapperComponent],
  template: `
    <app-motion-wrapper [config]="motion()" variant="none">
      <ejs-progressbar
        [id]="barId"
        [type]="resolvedType()"
        [value]="value()"
        [minimum]="options().minimum ?? minimum()"
        [maximum]="options().maximum ?? maximum()"
        [secondaryProgress]="resolvedBuffer()"
        [isIndeterminate]="options().isIndeterminate ?? indeterminate()"
        [segmentCount]="resolvedSegments().count"
        [enableProgressSegments]="resolvedSegments().enabled"
        [gapWidth]="resolvedSegments().gap"
        [showProgressValue]="options().showProgressValue ?? showLabel()"
        [labelStyle]="labelStyle()"
        [role]="resolvedTone()"
        [startAngle]="resolvedAngles().start"
        [endAngle]="resolvedAngles().end"
        [width]="box().width"
        [height]="box().height"
        [theme]="resolvedTheme()"
        [animation]="resolvedAnimation()"
        (valueChanged)="onValue($event)"
      />
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: block; width: 100%; min-width: 0; }
    :host(.is-round) { width: auto; }
  `,
  host: {
    '[class.is-round]': 'roundBox()',
  },
})
export class SfProgressBarComponent {
  private readonly theme = inject(ThemeService);

  protected readonly barId = `sf-progress-${++progressSeq}`;

  readonly kind = input<SfProgressKind>('Linear');
  readonly value = input(0);
  readonly minimum = input(0);
  readonly maximum = input(100);
  /** Secondary progress. Null leaves the buffer empty. */
  readonly secondaryProgress = input<number | null>(null);
  readonly indeterminate = input(false);
  readonly segmentCount = input(1);
  readonly showLabel = input(false);
  /** Label format. Empty uses the Syncfusion value text when `showLabel` is on. */
  readonly label = input('');
  readonly tone = input<SfProgressTone>('Auto');
  readonly width = input('');
  readonly height = input('');
  readonly motion = input<MotionInput>(undefined);
  readonly options = input<Partial<ProgressBarModel>>({});
  readonly valueChange = output<number>();

  protected resolvedType(): ProgressType {
    const explicit = this.options().type;
    if (explicit) return explicit;
    return this.kind() === 'Linear' ? 'Linear' : 'Circular';
  }

  protected resolvedBuffer(): number | undefined {
    const explicit = this.options().secondaryProgress;
    if (explicit != null) return explicit;
    const value = this.secondaryProgress();
    return value == null ? undefined : value;
  }

  protected roundBox(): boolean {
    return this.resolvedType() === 'Circular';
  }

  protected resolvedTone(): SfProgressTone {
    return this.options().role ?? this.tone();
  }

  protected resolvedTheme(): ProgressTheme {
    return this.options().theme ?? (this.theme.sfTheme() as ProgressTheme);
  }

  protected readonly resolvedAngles = computed(() => {
    const options = this.options();
    const semi = this.kind() === 'SemiCircular' && !options.type;
    return {
      start: options.startAngle ?? (semi ? 180 : 0),
      end: options.endAngle ?? (semi ? 0 : 0),
    };
  });

  protected readonly resolvedSegments = computed(() => {
    const options = this.options();
    const count = options.segmentCount ?? this.segmentCount();
    const enabled = options.enableProgressSegments ?? count > 1;
    return {
      count,
      enabled,
      gap: options.gapWidth ?? (enabled ? 4 : 0),
    };
  });

  protected readonly labelStyle = computed<FontModel>(() => {
    const custom = this.options().labelStyle ?? {};
    const text = custom.text ?? this.label();
    return {
      size: '12px',
      ...custom,
      text,
    };
  });

  protected readonly box = computed(() => {
    const options = this.options();
    const circular = this.resolvedType() === 'Circular';
    const semi = this.kind() === 'SemiCircular' && !options.type;
    const width = options.width ?? (this.width() || (circular ? (semi ? '180px' : '160px') : '100%'));
    const height = options.height ?? (this.height() || (semi ? '100px' : circular ? '160px' : '24px'));
    return { width: String(width), height: String(height) };
  });

  protected resolvedAnimation(): AnimationModel {
    const custom = this.options().animation;
    if (custom) return custom;
    return { enable: this.animationOn(), duration: 800 };
  }

  protected onValue(event: IProgressValueEventArgs): void {
    this.valueChange.emit(event.value);
  }

  private animationOn(): boolean {
    const motion = this.motion();
    if (motion === false || motion === 'none') return false;
    if (typeof motion === 'object' && !!motion && (motion.disabled || motion.variant === 'none')) return false;
    return true;
  }
}
