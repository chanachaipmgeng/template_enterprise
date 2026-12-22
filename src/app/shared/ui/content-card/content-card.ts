import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { headingLevel } from './card-model';

export type ContentCardLayout = 'stack' | 'split-start' | 'split-end';

/**
 * One glass card for articles, places, people and offers. Put it inside `app-tile-grid` (the host has the `listitem` role).
 *
 * Slots: `media` (an `app-card-media`), `head` (an author row above the title), `eyebrow` (a small category label),
 * the default slot (extra body such as a list), and `foot` (buttons, an author, a badge or ratings).
 * `title` and `text` draw the heading and paragraph; `level` sets the heading level so the page outline stays valid.
 * `split-start` and `split-end` put the media beside the text, and fold back to a stack when the card is narrow.
 *
 * Motion: the entrance (`ui-rise`) runs on the host and the hover lift on the inner surface, because an entrance that
 * fills forwards would otherwise pin `transform` and stop the lift. The card also lifts above its neighbours while focused.
 */
@Component({
  selector: 'app-content-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'listitem',
    class: 'ui-rise',
    '[style.--i]': 'index()',
    '[attr.data-layout]': 'layout()',
  },
  template: `
    <div class="cc ui-panel ui-motion ui-lift">
      <div class="cc-media"><ng-content select="[media]" /></div>
      <div class="cc-body">
        <div class="cc-head"><ng-content select="[head]" /></div>
        <div class="cc-eyebrow"><ng-content select="[eyebrow]" /></div>
        @if (title()) {
          <div class="cc-title" role="heading" [attr.aria-level]="aria()">{{ title() }}</div>
        }
        @if (text()) {
          <p class="cc-text">{{ text() }}</p>
        }
        <ng-content />
        <div class="cc-foot"><ng-content select="[foot]" /></div>
      </div>
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; container-type: inline-size; }
    :host(:focus-within) { position: relative; z-index: 5; }
    .cc {
      --panel-pad: 0;
      display: grid;
      height: 100%;
      overflow: hidden;
    }
    .cc:hover { transform: translateY(-2px); }
    .cc-media:empty, .cc-head:empty, .cc-eyebrow:empty, .cc-foot:empty { display: none; }
    .cc-media { min-width: 0; }
    .cc-body { display: flex; flex-direction: column; gap: var(--space-2); min-width: 0; padding: var(--space-4); }
    .cc-title { color: var(--ink); font-size: var(--text-lg); font-weight: 700; line-height: var(--leading-snug); overflow-wrap: anywhere; }
    .cc-text { margin: 0; color: var(--muted); font-size: var(--text-md); line-height: var(--leading-snug); overflow-wrap: anywhere; }
    .cc-foot { display: flex; flex-wrap: wrap; gap: var(--space-2); align-items: center; margin-block-start: auto; padding-block-start: var(--space-2); }

    :host([data-layout='split-start']) .cc { grid-template-columns: minmax(0, 2fr) minmax(0, 3fr); }
    :host([data-layout='split-end']) .cc { grid-template-columns: minmax(0, 3fr) minmax(0, 2fr); }
    :host([data-layout='split-end']) .cc-media { order: 2; }
    @container (max-width: 420px) {
      :host([data-layout^='split']) .cc { grid-template-columns: minmax(0, 1fr); }
      :host([data-layout='split-end']) .cc-media { order: 0; }
    }
  `,
})
export class ContentCardComponent {
  readonly title = input('');
  readonly text = input('');
  readonly layout = input<ContentCardLayout>('stack');
  /** Position in the grid, for the staggered entrance. */
  readonly index = input(0);
  /** Heading level of the title, 1 to 6. */
  readonly level = input(3);

  protected readonly aria = computed(() => headingLevel(this.level()));
}
