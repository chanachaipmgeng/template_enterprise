import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Labeled stack/row of live catalog demo variants. */
@Component({
  selector: 'app-catalog-variants',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div class="cat-variants" [attr.data-layout]="layout()"><ng-content /></div>`,
  styles: `
    .cat-variants {
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
      min-width: 0;
    }
    .cat-variants[data-layout='row'] {
      flex-direction: row;
      flex-wrap: wrap;
      align-items: flex-start;
    }
    .cat-variants[data-layout='row'] ::ng-deep > .cat-variant {
      flex: 1 1 220px;
      min-width: 0;
    }
  `,
})
export class CatalogVariants {
  readonly layout = input<'stack' | 'row'>('stack');
}

/** One labeled variant block inside {@link CatalogVariants}. */
@Component({
  selector: 'app-catalog-variant',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'cat-variant' },
  template: `
    <h3 class="cat-variant__label">{{ label() }}</h3>
    <div class="cat-variant__body"><ng-content /></div>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
      min-width: 0;
    }
    .cat-variant__label {
      margin: 0;
      font-size: var(--text-sm);
      font-weight: 700;
      letter-spacing: var(--tracking-label);
      text-transform: uppercase;
      color: var(--muted);
    }
    .cat-variant__body {
      min-width: 0;
    }
  `,
})
export class CatalogVariant {
  readonly label = input.required<string>();
}
