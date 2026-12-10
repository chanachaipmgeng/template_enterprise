import { ChangeDetectionStrategy, Component, computed, input, output, viewChild } from '@angular/core';
import { StepperComponent, StepperModule } from '@syncfusion/ej2-angular-navigations';
import { StepModel, StepperModel } from '@syncfusion/ej2-navigations';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { bindUnboundSfOptions, sfOption } from '../sf-options';

export interface SfStepperStep {
  label: string;
  iconCss?: string;
  text?: string;
  optional?: boolean;
  /** `true` valid, `false` invalid, `null` not decided. */
  isValid?: boolean | null;
  disabled?: boolean;
  cssClass?: string;
  status?: 'NotStarted' | 'InProgress' | 'Completed';
}

export type SfStepperOrientation = 'Horizontal' | 'Vertical';
export type SfStepperLabelPosition = 'Top' | 'Bottom' | 'Start' | 'End';
export type SfStepperStepType = 'Default' | 'Label' | 'Indicator';

const BOUND = ['steps', 'activeStep', 'linear', 'labelPosition', 'orientation', 'stepType', 'readOnly'] as const;

@Component({
  selector: 'app-sf-stepper',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [StepperModule, MotionWrapperComponent],
  template: `
    <app-motion-wrapper [config]="motion()" variant="fade-up">
      <ejs-stepper
        [steps]="models()"
        [activeStep]="bound().activeStep"
        [linear]="bound().linear"
        [labelPosition]="bound().labelPosition"
        [orientation]="bound().orientation"
        [stepType]="bound().stepType"
        [readOnly]="bound().readOnly"
        (activeStepChange)="onActiveStep($event)"
      />
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: block; width: 100%; min-width: 0; }
  `,
})
export class SfStepperComponent {
  readonly steps = input<readonly SfStepperStep[]>([]);
  readonly activeStep = input(0);
  readonly linear = input(false);
  readonly orientation = input<SfStepperOrientation>('Horizontal');
  readonly labelPosition = input<SfStepperLabelPosition>('Bottom');
  readonly stepType = input<SfStepperStepType>('Default');
  readonly readOnly = input(false);
  readonly motion = input<MotionInput>(undefined);
  readonly options = input<Partial<StepperModel>>({});
  readonly activeStepChange = output<number>();

  private readonly host = viewChild(StepperComponent);

  protected readonly bound = computed(() => {
    const options = this.options();
    return {
      activeStep: sfOption(options, 'activeStep', this.activeStep()),
      linear: sfOption(options, 'linear', this.linear()),
      labelPosition: sfOption(options, 'labelPosition', this.labelPosition()),
      orientation: sfOption(options, 'orientation', this.orientation()),
      stepType: sfOption(options, 'stepType', this.stepType()),
      readOnly: sfOption(options, 'readOnly', this.readOnly()),
    };
  });

  protected readonly models = computed<StepModel[]>(() => {
    const source = this.options().steps ?? this.steps();
    return source.map((step) => toStep(step));
  });

  constructor() {
    bindUnboundSfOptions(this.host, this.options, BOUND);
  }

  protected onActiveStep(step: number): void {
    if (typeof step !== 'number' || Number.isNaN(step)) return;
    this.activeStepChange.emit(step);
  }
}

function toStep(step: SfStepperStep | StepModel): StepModel {
  const model: StepModel = {
    label: step.label ?? '',
    iconCss: step.iconCss ?? '',
    text: step.text ?? '',
    optional: step.optional ?? false,
  };
  if (step.isValid !== undefined) model.isValid = step.isValid;
  if (step.disabled) model.disabled = true;
  if (step.cssClass) model.cssClass = step.cssClass;
  if (step.status) model.status = step.status;
  return model;
}
