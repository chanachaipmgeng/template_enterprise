import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** One example on a showcase screen: what it is, how to use it, and the live demo that goes in the slot. */
export interface ShowcaseCase {
  id: string;
  title: string;
  description: string;
  /** Source shown under "วิธีใช้". */
  snippet: string;
}

let nextCaseId = 0;

/**
 * The frame every showcase gallery screen repeats per example: a titled section, the demo in the default
 * slot, the last event the demo reported, and the usage snippet. The screen keeps its own demo wrapper and its
 * `@defer (on viewport)` block inside the slot.
 *
 * Set `panel` for a glass box around the whole case. `--sc-gap` and `--sc-pad` tune the spacing.
 */
@Component({
  selector: 'app-showcase-case',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="sc" [class.ui-panel]="panel()" [attr.aria-labelledby]="titleId()">
      <div class="sc-meta">
        <h3 class="sc-title" [id]="titleId()">{{ case().title }}</h3>
        <p class="ui-header-sub">{{ case().description }}</p>
      </div>
      <ng-content />
      <p class="sc-last" aria-live="polite">
        <span class="ui-eyebrow">เหตุการณ์ล่าสุด</span>
        {{ lastEvent() || 'ยังไม่มี' }}
      </p>
      <details class="sc-code">
        <summary>วิธีใช้</summary>
        <pre class="ui-code"><code>{{ case().snippet }}</code></pre>
      </details>
    </section>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .sc { display: grid; gap: var(--sc-gap, var(--space-2)); min-width: 0; }
    .sc.ui-panel { --panel-pad: var(--sc-pad, var(--space-4)); gap: var(--sc-gap, var(--space-2-5)); }
    .sc-meta { display: grid; gap: var(--space-0-5); }
    .sc-title { margin: 0; font-size: var(--text-lg); }
    .sc-last { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-2); margin: 0; color: var(--muted); font-size: var(--text-sm); overflow-wrap: anywhere; }
    .sc-code summary { cursor: pointer; color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class ShowcaseCaseComponent {
  readonly case = input.required<ShowcaseCase>();
  /** Text for "เหตุการณ์ล่าสุด". Empty shows "ยังไม่มี". */
  readonly lastEvent = input<string | null | undefined>('');
  /** Wrap the whole case in a glass panel. */
  readonly panel = input(false);

  private readonly uid = nextCaseId++;
  protected readonly titleId = computed(() => `sc-${this.uid}-${this.case().id}`);
}