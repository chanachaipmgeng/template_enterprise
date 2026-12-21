import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';

/**
 * Frame for a filter panel: a glass card with a header (title, optional subtitle, selected count, tools, close),
 * a scrolling body and a footer that stays in view. `sidebar` fills the height of its column, `dialog` floats.
 *
 * Slots: `[frameTools]` in the header, `[frameTabs]` and `[frameTop]` under it, default for the body, `[frameFoot]` for the buttons.
 */
@Component({
  selector: 'app-filter-frame',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      class="fr ui-panel ui-pop"
      [attr.data-variant]="variant()"
      [attr.role]="variant() === 'sidebar' ? 'complementary' : 'dialog'"
      [attr.aria-label]="title()"
    >
      <header class="fr-head">
        <div class="fr-titles">
          <h2 class="fr-title">
            {{ title() }}
            @if (count() > 0) {
              <span class="fr-count" [attr.aria-label]="count() + ' ' + copy().active">{{ count() }}</span>
            }
          </h2>
          @if (subtitle()) {
            <p class="fr-sub">{{ subtitle() }}</p>
          }
        </div>
        <div class="fr-tools">
          <ng-content select="[frameTools]" />
          @if (showClose()) {
            <button type="button" class="fr-close ui-motion ui-press" [attr.aria-label]="copy().close" [attr.title]="copy().close" (click)="closed.emit()">
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="m5 5 10 10M15 5 5 15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
              </svg>
            </button>
          }
        </div>
      </header>
      <ng-content select="[frameTabs]" />
      <ng-content select="[frameTop]" />
      <div class="fr-body"><ng-content /></div>
      <footer class="fr-foot"><ng-content select="[frameFoot]" /></footer>
    </section>
  `,
  styles: `
    :host { display: block; min-width: 0; height: 100%; }
    .fr { --panel-pad: 0; display: flex; flex-direction: column; overflow: hidden; max-width: 400px; }
    .fr[data-variant='sidebar'] { height: 100%; min-height: 420px; }
    .fr[data-variant='dialog'] { max-width: var(--fr-max-w, 520px); }
    .fr-head { display: flex; align-items: flex-start; justify-content: space-between; gap: var(--space-2); padding: var(--space-3) var(--space-3) var(--space-2); }
    .fr-titles { display: grid; gap: var(--space-0-5); min-width: 0; }
    .fr-title { display: inline-flex; align-items: center; gap: var(--space-2); margin: 0; color: var(--ink); font-size: var(--text-lg); font-weight: 700; }
    .fr-sub { margin: 0; color: var(--muted); font-size: var(--text-sm); }
    .fr-count {
      min-width: 22px;
      padding: 0 var(--space-1-5);
      border-radius: var(--radius-pill);
      background: var(--primary);
      color: var(--on-primary);
      font-size: var(--text-xs);
      font-weight: 700;
      line-height: 22px;
      text-align: center;
      font-variant-numeric: tabular-nums;
    }
    .fr-tools { display: inline-flex; flex: none; align-items: center; gap: var(--space-1); }
    .fr-close {
      display: inline-grid;
      place-items: center;
      width: 32px;
      height: 32px;
      padding: 0;
      border: 0;
      border-radius: var(--radius-pill);
      background: transparent;
      color: var(--muted);
      cursor: pointer;
    }
    .fr-close svg { width: 16px; height: 16px; }
    .fr-close:hover { background: color-mix(in srgb, var(--ink) 8%, transparent); color: var(--ink); }
    .fr-close:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: 1px; }
    .fr-body { flex: 1 1 auto; min-height: 0; padding: var(--space-1) var(--space-3) var(--space-3); overflow-y: auto; }
    .fr-foot { display: flex; flex-wrap: wrap; gap: var(--space-2); padding: var(--space-3); border-top: 1px solid var(--border-glass); }
    .fr-foot:not(:has(*)) { display: none; }
    .fr-foot > * { flex: 1 1 0; justify-content: center; }
  `,
})
export class FilterFrameComponent {
  readonly title = input.required<string>();
  readonly subtitle = input('');
  readonly variant = input<'sidebar' | 'dialog'>('sidebar');
  /** Number of fields set. Shown as a pill next to the title when above 0. */
  readonly count = input(0);
  readonly showClose = input(true);

  readonly closed = output<void>();

  protected readonly copy = computed(() => {
    localeSignal();
    return { close: t('filterClose'), active: t('filterActive') };
  });
}
