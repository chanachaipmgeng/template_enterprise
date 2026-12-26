import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Decorative heading for the org-chart recipe. */
@Component({
  selector: 'app-org-chart-hero',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="oc-hero">
      <div class="oc-backdrop" aria-hidden="true">
        <span class="oc-blob oc-blob--a"></span>
        <span class="oc-blob oc-blob--b"></span>
        <span class="oc-blob oc-blob--c"></span>
      </div>

      <div class="oc-art ui-rise">
        <span class="oc-art__wash" aria-hidden="true"></span>
        <span class="ui-grain" aria-hidden="true"></span>
        <div class="oc-brand">
          <span class="ui-brand-mark ui-pop" aria-hidden="true">{{ productMark() }}</span>
          <span>
            <strong>{{ productName() }}</strong>
            <span class="oc-kicker">{{ kicker() }}</span>
          </span>
        </div>
        <p class="ui-eyebrow ui-rise" style="--i: 1">{{ eyebrow() }}</p>
        <h2 id="org-chart-title" class="ui-heading-1 ui-rise" style="--i: 2">{{ title() }}</h2>
        <p class="ui-lead ui-rise" style="--i: 3">{{ lead() }}</p>
      </div>
    </div>
  `,
  styles: `:host { display: block; min-width: 0; }`,
})
export class OrgChartHeroComponent {
  readonly productMark = input('');
  readonly productName = input('');
  readonly kicker = input('');
  readonly eyebrow = input('');
  readonly title = input('');
  readonly lead = input('');
}
