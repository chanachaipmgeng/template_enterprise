import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Explains a Preview control that cannot ship on the pinned Syncfusion 32.2.x line. */
@Component({
  selector: 'app-sf-preview-gap',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="sf-preview-gap" role="status">
      <p class="sf-preview-gap__chip">Preview</p>
      <p class="sf-preview-gap__title">{{ title() }}</p>
      <p class="sf-preview-gap__detail">{{ detail() }}</p>
    </section>
  `,
  styles: `
    .sf-preview-gap {
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin: 0;
      padding: 16px 18px;
      border: 1px solid var(--line);
      border-radius: var(--radius-nested, 14px);
      background: var(--card);
      color: var(--ink);
    }
    .sf-preview-gap__chip {
      align-self: flex-start;
      margin: 0;
      padding: 2px 8px;
      border-radius: var(--radius-pill, 999px);
      background: color-mix(in srgb, var(--amber) 18%, transparent);
      color: var(--amber);
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.04em;
      text-transform: uppercase;
    }
    .sf-preview-gap__title {
      margin: 0;
      font-size: 16px;
      font-weight: 700;
    }
    .sf-preview-gap__detail {
      margin: 0;
      color: var(--muted);
      font-size: 14px;
      line-height: 1.5;
    }
  `,
})
export class SfPreviewGapComponent {
  readonly title = input.required<string>();
  readonly detail = input.required<string>();
}
