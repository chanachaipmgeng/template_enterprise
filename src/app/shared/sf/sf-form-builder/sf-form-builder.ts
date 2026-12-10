import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { SF_PREVIEW_ENABLED } from '../sf-preview';
import { SfPreviewGapComponent } from '../sf-preview-gap';

/**
 * `@syncfusion/ej2-angular-form-builder` publishes from 35.1.37 upward
 * (35.1.37, 35.1.42, 35.2.12). enterprise-shell is pinned to Syncfusion 32.2.x,
 * so this wrapper does not load a newer major. Field palette, drag-and-drop layout,
 * and schema JSON stay unavailable on this line.
 */
export const SF_FORM_BUILDER_GAP =
  '@syncfusion/ej2-angular-form-builder publishes from 35.1.37 upward (35.1.37, 35.1.42, 35.2.12). enterprise-shell is pinned to Syncfusion 32.2.x, so this wrapper does not load a newer major. Field palette, drag-and-drop layout, and schema JSON stay unavailable on this line.';

export interface SfFormSchemaField {
  id: string;
  type: string;
  label: string;
  required?: boolean;
  placeholder?: string;
}

/** Schema JSON the Form Builder would emit once a 32.2.x package exists. */
export interface SfFormSchema {
  fields: readonly SfFormSchemaField[];
}

export interface SfFormBuilderOptions {
  motion?: MotionInput;
  readOnly?: boolean;
}

@Component({
  selector: 'app-sf-form-builder',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MotionWrapperComponent, SfPreviewGapComponent],
  template: `
    @if (previewEnabled) {
      <app-motion-wrapper [config]="options().motion ?? motion()" variant="fade-up">
        <app-sf-preview-gap title="Form Builder" [detail]="gap" />
      </app-motion-wrapper>
    }
  `,
  styles: `
    :host { display: block; width: 100%; min-width: 0; }
  `,
})
export class SfFormBuilderComponent {
  protected readonly previewEnabled = inject(SF_PREVIEW_ENABLED);
  protected readonly gap = SF_FORM_BUILDER_GAP;

  /** Kept for the future builder. The 32.2.x gap does not echo or edit it. */
  readonly schema = input<SfFormSchema | null>(null);
  readonly readOnly = input(false);
  readonly motion = input<MotionInput>(undefined);
  readonly options = input<SfFormBuilderOptions>({});

  /** Emits edited schema JSON once a 32.2.x Form Builder package exists. */
  readonly schemaChange = output<SfFormSchema>();
}
