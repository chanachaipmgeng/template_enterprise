import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { ListGlyphComponent } from '../list/list-glyph';
import { FaqVoteComponent } from './faq-vote';
import { faqHighlight } from './faq-model';

let nextFaqId = 1;

/**
 * One question of an FAQ accordion. The answer opens by animating its height (`grid-template-rows` 0fr to 1fr),
 * so nothing is measured; the plus turns into a cross and the text settles in. A closed answer is `inert`.
 * Words of `query` are marked in the question and the answer. `index` above 0 adds a number before the question.
 */
@Component({
  selector: 'app-faq-item',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ListGlyphComponent, FaqVoteComponent],
  template: `
    <article class="fi ui-panel" [class.is-open]="open()">
      <h3 class="fi-heading">
        <button
          type="button"
          class="fi-button ui-motion ui-press"
          [id]="buttonId"
          [attr.aria-expanded]="open()"
          [attr.aria-controls]="panelId"
          (click)="open.set(!open())"
        >
          @if (index() > 0) {
            <span class="fi-index" aria-hidden="true">{{ numberLabel() }}</span>
          }
          <span class="fi-q">
            @for (part of questionParts(); track $index) {
              @if (part.hit) {
                <mark class="fi-mark">{{ part.text }}</mark>
              } @else {
                {{ part.text }}
              }
            }
          </span>
          <span class="fi-icon" aria-hidden="true"><app-list-glyph name="plus" /></span>
        </button>
      </h3>
      <div class="fi-panel" [id]="panelId" role="region" [attr.aria-labelledby]="buttonId" [attr.inert]="open() ? null : ''">
        <div class="fi-inner">
          <div class="fi-content">
            <p class="fi-a">
              @for (part of answerParts(); track $index) {
                @if (part.hit) {
                  <mark class="fi-mark">{{ part.text }}</mark>
                } @else {
                  {{ part.text }}
                }
              }
            </p>
            <ng-content />
            @if (votable()) {
              <app-faq-vote (voted)="voted.emit($event)" />
            }
          </div>
        </div>
      </div>
    </article>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .fi { --panel-pad: 0; overflow: hidden; }
    .fi.is-open { border-color: color-mix(in srgb, var(--primary-bright) 45%, var(--border-glass)); }
    .fi-heading { margin: 0; font-size: inherit; }
    .fi-button {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      width: 100%;
      padding: var(--space-3-5) var(--space-4);
      border: 0;
      background: transparent;
      color: var(--ink);
      font: inherit;
      font-weight: 600;
      text-align: start;
      cursor: pointer;
    }
    .fi-button:hover { background: color-mix(in srgb, var(--primary-bright) 8%, transparent); }
    .fi-button:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: -2px; }
    .fi-index {
      display: inline-grid;
      place-items: center;
      flex: none;
      min-width: 28px;
      height: 28px;
      border-radius: var(--radius-pill);
      background: color-mix(in srgb, var(--primary-bright) 16%, transparent);
      color: var(--primary-bright);
      font-size: var(--text-sm);
      font-variant-numeric: tabular-nums;
    }
    .fi-q { flex: 1; min-width: 0; overflow-wrap: anywhere; }
    .fi-icon {
      display: inline-grid;
      place-items: center;
      flex: none;
      width: 28px;
      height: 28px;
      border-radius: var(--radius-pill);
      color: var(--muted);
      font-size: var(--text-lg);
      transition: transform calc(var(--ui-dur) * 1.5) var(--ui-ease), background-color var(--ui-dur) var(--ui-ease), color var(--ui-dur) var(--ui-ease);
    }
    .is-open .fi-icon { transform: rotate(135deg); background: color-mix(in srgb, var(--primary-bright) 16%, transparent); color: var(--primary-bright); }
    .fi-panel {
      display: grid;
      grid-template-rows: 0fr;
      transition: grid-template-rows calc(var(--ui-dur) * 1.5) var(--ui-ease);
    }
    .is-open .fi-panel { grid-template-rows: 1fr; }
    .fi-inner { min-height: 0; overflow: hidden; }
    .fi-content {
      display: grid;
      gap: var(--space-3);
      padding: 0 var(--space-4) var(--space-4);
      opacity: 0;
      transform: translateY(-6px);
      transition: opacity var(--ui-dur) var(--ui-ease), transform var(--ui-dur) var(--ui-ease);
    }
    .is-open .fi-content { opacity: 1; transform: none; transition-delay: calc(var(--ui-dur) * 0.4); }
    .fi-a { margin: 0; color: var(--muted); line-height: 1.65; overflow-wrap: anywhere; }
    .fi-mark { padding: 0 2px; border-radius: var(--radius-xs); background: color-mix(in srgb, var(--primary-bright) 30%, transparent); color: inherit; }
  `,
})
export class FaqItemComponent {
  readonly question = input.required<string>();
  readonly answer = input.required<string>();
  readonly open = model(false);
  /** Words to mark in the question and the answer. */
  readonly query = input('');
  /** 1-based position shown before the question. 0 hides the number. */
  readonly index = input(0);
  /** Adds the "was this helpful" row under the answer. */
  readonly votable = input(false);
  readonly voted = output<boolean>();

  private readonly uid = nextFaqId++;
  protected readonly buttonId = `fi-btn-${this.uid}`;
  protected readonly panelId = `fi-panel-${this.uid}`;

  protected readonly numberLabel = computed(() => String(this.index()).padStart(2, '0'));
  protected readonly questionParts = computed(() => faqHighlight(this.question(), this.query()));
  protected readonly answerParts = computed(() => faqHighlight(this.answer(), this.query()));
}
