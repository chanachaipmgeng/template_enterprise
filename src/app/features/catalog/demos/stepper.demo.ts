import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { StepperModel } from '@syncfusion/ej2-navigations';
import { SfStepperComponent, SfStepperStep } from '../../../shared/sf/sf-stepper/sf-stepper';
import { CatalogDemoContext } from '../catalog-demo.context';

const STEPS: SfStepperStep[] = [
  { label: 'ข้อมูล', iconCss: 'e-icons e-edit', text: '1' },
  { label: 'ตรวจทาน', iconCss: 'e-icons e-description', text: '2' },
  { label: 'ยืนยัน', iconCss: 'e-icons e-check', text: '3' },
];

@Component({
  selector: 'app-catalog-stepper-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfStepperComponent],
  template: `
    <app-sf-stepper
      [steps]="steps"
      [activeStep]="step()"
      [linear]="ctx.on('linear')"
      motion="none"
      [options]="options()"
      (activeStepChange)="step.set($event)"
    />
  `,
})
export class StepperCatalogDemo {
  protected readonly ctx = inject(CatalogDemoContext);
  protected readonly steps = STEPS;
  protected readonly step = signal(0);
  protected readonly options = computed(() => this.ctx.options() as Partial<StepperModel>);
}
