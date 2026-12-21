import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { SF_PREVIEW_ENABLED } from '../sf-preview';
import {
  SF_FORM_BUILDER_GAP,
  SfFormBuilderComponent,
  type SfFormBuilderOptions,
  type SfFormSchema,
} from './sf-form-builder';

const SCHEMA: SfFormSchema = {
  fields: [
    { id: 'name', type: 'text', label: 'ชื่อ', required: true, placeholder: 'ชื่อ' },
    { id: 'email', type: 'email', label: 'อีเมล', required: true },
    { id: 'note', type: 'textarea', label: 'บันทึก' },
  ],
};

@Component({
  selector: 'app-sf-form-builder-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfFormBuilderComponent],
  template: `
    <div class="preview-demo">
      @if (!previewEnabled) {
        <p class="preview-demo__note">{{ gap }}</p>
      }
      <app-sf-form-builder [schema]="schema" [readOnly]="true" [options]="options()" />
    </div>
  `,
  styles: `
    .preview-demo { display: flex; flex-direction: column; gap: var(--space-3); max-width: 720px; }
    .preview-demo__note { margin: 0; color: var(--muted); font-size: var(--text-sm); line-height: 1.5; }
  `,
})
export class SfFormBuilderDemo {
  private readonly ctx = inject(CatalogDemoContext, { optional: true });
  protected readonly previewEnabled = inject(SF_PREVIEW_ENABLED);
  protected readonly gap = SF_FORM_BUILDER_GAP;
  protected readonly schema = SCHEMA;
  protected readonly options = computed(() => (this.ctx?.options() ?? {}) as SfFormBuilderOptions);
}
