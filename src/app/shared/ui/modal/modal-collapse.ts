import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { ListGlyphComponent } from '../list/list-glyph';

let nextCollapseId = 1;

/**
 * One section of a modal accordion. The panel opens by animating its height (`grid-template-rows` 0fr to 1fr),
 * so no measuring is needed. The page keeps one section open by owning the `open` flags.
 * A closed panel is `inert`, so its fields cannot take focus.
 */
@Component({
  selector: 'app-modal-collapse',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ListGlyphComponent],
  template: `
    <section class="mc ui-panel" [class.is-open]="open()">
      <h3 class="mc-heading">
        <button
          type="button"
          class="mc-button ui-motion ui-press"
          [id]="buttonId"
          [attr.aria-expanded]="open()"
          [attr.aria-controls]="panelId"
          (click)="open.set(!open())"
        >
          <span class="mc-copy">
            <span class="mc-title">{{ title() }}</span>
            @if (subtitle()) {
              <span class="mc-sub">{{ subtitle() }}</span>
            }
          </span>
          @if (done()) {
            <span class="mc-done ui-pop" aria-hidden="true"><app-list-glyph name="check" /></span>
          }
          <span class="mc-chevron" aria-hidden="true"><app-list-glyph name="down" /></span>
        </button>
      </h3>
      <div class="mc-panel" [id]="panelId" role="region" [attr.aria-labelledby]="buttonId" [attr.inert]="open() ? null : ''">
        <div class="mc-inner"><div class="mc-content"><ng-content /></div></div>
      </div>
    </section>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .mc { --panel-pad: 0; overflow: hidden; }
    .mc-heading { margin: 0; }
    .mc-button {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      width: 100%;
      padding: var(--space-3) var(--space-4);
      border: 0;
      background: transparent;
      color: var(--ink);
      font: inherit;
      text-align: start;
      cursor: pointer;
    }
    .mc-button:hover { background: color-mix(in srgb, var(--primary-bright) 8%, transparent); }
    .mc-button:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: -2px; }
    .mc-copy { display: grid; flex: 1; gap: var(--space-0-5); min-width: 0; }
    .mc-title { font-weight: 700; }
    .mc-sub { color: var(--muted); font-size: var(--text-sm); }
    .mc-done {
      display: inline-grid;
      place-items: center;
      width: 22px;
      height: 22px;
      border-radius: var(--radius-pill);
      background: color-mix(in srgb, var(--good) 20%, transparent);
      color: var(--good);
    }
    .mc-chevron { display: inline-flex; color: var(--muted); transition: transform var(--ui-dur) var(--ui-ease); }
    .is-open .mc-chevron { transform: rotate(180deg); }
    .mc-panel {
      display: grid;
      grid-template-rows: 0fr;
      transition: grid-template-rows calc(var(--ui-dur) * 1.5) var(--ui-ease);
    }
    .is-open .mc-panel { grid-template-rows: 1fr; }
    .mc-inner { min-height: 0; overflow: hidden; }
    .mc-content { padding: var(--space-1) var(--space-4) var(--space-4); }
  `,
})
export class ModalCollapseComponent {
  readonly title = input.required<string>();
  readonly subtitle = input('');
  readonly open = model(false);
  /** Shows a check once the section is filled in. */
  readonly done = input(false);

  private readonly uid = nextCollapseId++;
  protected readonly buttonId = `mc-btn-${this.uid}`;
  protected readonly panelId = `mc-panel-${this.uid}`;
}
