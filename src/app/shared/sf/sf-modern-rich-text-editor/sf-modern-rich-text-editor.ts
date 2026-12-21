import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { SF_PREVIEW_ENABLED } from '../sf-preview';

/**
 * 32.2.9 ships `ejs-richtexteditor` only. There is no Modern Rich Text Editor
 * component and no 32.2 package that adds one. This wrapper keeps the stable
 * surface (value, placeholder, toolbar items) and renders nothing unless
 * `SF_PREVIEW_ENABLED` is true.
 */
export const SF_MODERN_RTE_GAP =
  '@syncfusion/ej2-angular-richtexteditor@32.2.9 exports RichTextEditorComponent (ejs-richtexteditor) only. No Modern Rich Text Editor selector exists on the 32.2 line.';

export interface SfModernRichTextEditorOptions {
  value?: string;
  placeholder?: string;
  toolbarItems?: readonly string[];
  height?: string;
}

@Component({
  selector: 'app-sf-modern-rich-text-editor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MotionWrapperComponent],
  template: `
    @if (enabled) {
      <app-motion-wrapper [config]="motion()" variant="fade-up">
        <div class="sf-modern-gap" role="note">
          <span class="sf-modern-gap__chip">Preview</span>
          <p class="sf-modern-gap__title">Modern Rich Text Editor ยังไม่มีในสาย 32.2</p>
          <p class="sf-modern-gap__gap">{{ gap }}</p>
          <dl>
            <div>
              <dt>placeholder</dt>
              <dd>{{ resolvedPlaceholder() || '—' }}</dd>
            </div>
            <div>
              <dt>toolbar</dt>
              <dd>{{ toolbarLabel() }}</dd>
            </div>
            <div>
              <dt>value</dt>
              <dd>{{ resolvedValue() || '—' }}</dd>
            </div>
          </dl>
        </div>
      </app-motion-wrapper>
    }
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
      min-width: 0;
    }
    .sf-modern-gap {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
      padding: var(--space-3-5);
      border-radius: var(--radius-sm);
      border: 1px dashed var(--border-glass, #d7dbe7);
      background: var(--surface, transparent);
    }
    .sf-modern-gap__chip {
      align-self: flex-start;
      border-radius: var(--radius-pill);
      padding: var(--space-0-5) var(--space-2);
      font-size: var(--text-xs);
      font-weight: 700;
      color: #1a1400;
      background: #ffe14a;
    }
    .sf-modern-gap__title {
      margin: 0;
      font-weight: 700;
    }
    .sf-modern-gap__gap {
      margin: 0;
      font-size: var(--text-sm);
      color: var(--muted, #5c6578);
    }
    dl {
      display: grid;
      gap: var(--space-1-5);
      margin: 0;
    }
    dl div {
      display: grid;
      grid-template-columns: 96px minmax(0, 1fr);
      gap: var(--space-2);
      font-size: var(--text-sm);
    }
    dt {
      margin: 0;
      color: var(--muted, #5c6578);
    }
    dd {
      margin: 0;
      overflow-wrap: anywhere;
    }
  `,
})
export class SfModernRichTextEditorComponent {
  protected readonly enabled = inject(SF_PREVIEW_ENABLED);
  protected readonly gap = SF_MODERN_RTE_GAP;

  readonly value = input('');
  readonly placeholder = input('');
  readonly toolbarItems = input<readonly string[]>([]);
  readonly height = input('280px');
  readonly motion = input<MotionInput>(undefined);
  /** Stable surface only. Syncfusion model types stay out so preview churn cannot leak. */
  readonly options = input<SfModernRichTextEditorOptions>({});
  readonly valueChange = output<string>();

  protected readonly resolvedValue = computed(() => this.options().value ?? this.value());
  protected readonly resolvedPlaceholder = computed(
    () => this.options().placeholder ?? this.placeholder(),
  );
  protected readonly resolvedToolbar = computed(
    () => this.options().toolbarItems ?? this.toolbarItems(),
  );
  protected readonly toolbarLabel = computed(() => this.resolvedToolbar().join(', ') || '—');
}
