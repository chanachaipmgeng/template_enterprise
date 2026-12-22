import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { StepperModel } from '@syncfusion/ej2-navigations';
import { SfStepperComponent, SfStepperStep } from '../../../shared/sf/sf-stepper/sf-stepper';
import { CatalogDemoContext } from '../../../shared/sf/catalog-demo/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../shared/sf/catalog-demo/catalog-variants';

const STEPS: SfStepperStep[] = [
  { label: 'ข้อมูล', iconCss: 'e-icons e-edit', text: '1' },
  { label: 'ตรวจทาน', iconCss: 'e-icons e-description', text: '2' },
  { label: 'ยืนยัน', iconCss: 'e-icons e-check', text: '3' },
];

@Component({
  selector: 'app-catalog-stepper-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfStepperComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="แนวนอน">
        <app-sf-stepper
          [steps]="steps"
          [activeStep]="step()"
          [linear]="ctx.on('linear')"
          motion="none"
          [options]="options()"
          (activeStepChange)="step.set($event)"
        />
      </app-catalog-variant>
      <app-catalog-variant label="แนวตั้ง">
        <app-sf-stepper
          [steps]="steps"
          [activeStep]="verticalStep()"
          orientation="Vertical"
          labelPosition="End"
          motion="none"
          (activeStepChange)="verticalStep.set($event)"
        />
      </app-catalog-variant>
      <app-catalog-variant label="ไม่มีป้ายชื่อ">
        <app-sf-stepper [steps]="steps" [activeStep]="1" stepType="Indicator" motion="none" />
      </app-catalog-variant>
      <app-catalog-variant label="อ่านอย่างเดียว">
        <app-sf-stepper [steps]="steps" [activeStep]="1" [readOnly]="true" motion="none" />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
})
export class StepperCatalogDemo {
  protected readonly ctx = inject(CatalogDemoContext);
  protected readonly steps = STEPS;
  protected readonly step = signal(0);
  protected readonly verticalStep = signal(1);
  protected readonly options = computed(() => this.ctx.options() as Partial<StepperModel>);
}
