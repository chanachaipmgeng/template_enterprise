import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { SF_PREVIEW_ENABLED } from '../sf-preview';
import { SfPreviewGapComponent } from '../sf-preview-gap';
import { type SfFormSchema } from '../sf-form-builder/sf-form-builder';

/**
 * `@syncfusion/ej2-angular-form-renderer` publishes from 34.2.2 upward
 * (latest on the registry: 35.2.12). enterprise-shell is pinned to Syncfusion 32.2.x,
 * so this wrapper does not load a newer major. Schema rendering, validation,
 * and submit stay unavailable on this line.
 */
export const SF_FORM_RENDERER_GAP =
  '@syncfusion/ej2-angular-form-renderer publishes from 34.2.2 upward (latest on the registry: 35.2.12). enterprise-shell is pinned to Syncfusion 32.2.x, so this wrapper does not load a newer major. Schema rendering, validation, and submit stay unavailable on this line.';

export interface SfFormRendererOptions {
  motion?: MotionInput;
  readOnly?: boolean;
}

export interface SfFormSubmitValue {
  valid: boolean;
  value: Readonly<Record<string, unknown>>;
}

@Component({
  selector: 'app-sf-form-renderer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MotionWrapperComponent, SfPreviewGapComponent],
  template: `
    @if (previewEnabled) {
      <app-motion-wrapper [config]="options().motion ?? motion()" variant="fade-up">
        <app-sf-preview-gap title="Form Renderer" [detail]="gap" />
      </app-motion-wrapper>
    }
  `,
  styles: `
    :host { display: block; width: 100%; min-width: 0; }
  `,
})
export class SfFormRendererComponent {
  protected readonly previewEnabled = inject(SF_PREVIEW_ENABLED);
  protected readonly gap = SF_FORM_RENDERER_GAP;

  /** Form Builder schema JSON. Rendering waits for a 32.2.x package. */
  readonly schema = input<SfFormSchema | null>(null);
  readonly readOnly = input(false);
  readonly motion = input<MotionInput>(undefined);
  readonly options = input<SfFormRendererOptions>({});

  /** Emits a validated submit once a 32.2.x Form Renderer package exists. */
  readonly submitForm = output<SfFormSubmitValue>();
}
