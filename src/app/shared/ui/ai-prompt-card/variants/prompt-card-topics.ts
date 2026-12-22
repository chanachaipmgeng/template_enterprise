import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { ListGlyphComponent } from '../../list/list-glyph';
import { toggleChoice, type PromptCardItem } from '../ai-prompt-card-model';
import { PROMPT_TOPICS } from '../ai-prompt-card-samples';
import { PromptCardIconComponent } from '../prompt-card-icon';
import { PromptCardGridComponent } from '../prompt-card-grid';
import { PromptCardComponent } from '../prompt-card';

/**
 * "What should the AI make?": a few big cards, each with an icon, a title and an arrow that says it leads to the next
 * step. A card is one button with `aria-pressed`. Pressing it chooses it (`[(selected)]`, a text tag says "Selected" next
 * to the colour) and reports it through `picked`; pressing the chosen card again clears the choice and reports nothing.
 * `disabled` locks every card, `loading` and an empty `items` show a placeholder or a message.
 */
@Component({
  selector: 'app-prompt-card-topics',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PromptCardGridComponent, PromptCardComponent, PromptCardIconComponent, ListGlyphComponent],
  template: `
    <app-prompt-card-grid
      min="17rem"
      [label]="label() || defaultLabel()"
      [loading]="loading()"
      [empty]="items().length === 0"
      [emptyLabel]="emptyText()"
      [skeletons]="4"
    >
      @for (item of items(); track item.id; let i = $index) {
        <app-prompt-card [index]="i" [selected]="selected() === item.id" [disabled]="disabled()">
          <button
            type="button"
            class="pt ui-press"
            [attr.aria-pressed]="selected() === item.id"
            [disabled]="disabled()"
            (click)="pick(item)"
          >
            <app-prompt-card-icon [glyph]="item.glyph" [tone]="item.tone" />
            <span class="pt-body">
              <span class="pt-title">{{ item.title }}</span>
              <span class="pt-text">{{ item.text }}</span>
            </span>
            @if (selected() === item.id) {
              <span class="ui-tag pt-tag ui-pop" aria-hidden="true">{{ copy().selected }}</span>
            }
            <span class="pt-arrow ui-motion" aria-hidden="true"><app-list-glyph name="arrow" /></span>
            <span class="ui-visually-hidden">{{ copy().next }}</span>
          </button>
        </app-prompt-card>
      }
    </app-prompt-card-grid>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .pt {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      width: 100%;
      min-width: 0;
      padding: var(--space-3) var(--space-4);
      border: 0;
      background: none;
      color: var(--ink);
      font: inherit;
      text-align: start;
      cursor: pointer;
    }
    .pt:disabled { cursor: not-allowed; }
    .pt:focus-visible { outline: none; }
    .pt-body { display: grid; flex: 1 1 auto; gap: var(--space-0-5); min-width: 0; }
    .pt-title { font-size: var(--text-md); font-weight: 700; line-height: var(--leading-snug); overflow-wrap: anywhere; }
    .pt-text { color: var(--muted); font-size: var(--text-sm); line-height: var(--leading-snug); overflow-wrap: anywhere; }
    .pt-tag { --tag-tone: var(--primary-bright); }
    .pt-arrow { display: inline-flex; flex: none; color: var(--muted); font-size: 1.125rem; }
    .pt:hover:not(:disabled) .pt-arrow { color: var(--primary-bright); transform: translateX(3px); }
  `,
})
export class PromptCardTopicsComponent {
  readonly items = input<readonly PromptCardItem[]>(PROMPT_TOPICS);
  /** Id of the chosen card, or `''`. */
  readonly selected = model('');
  readonly loading = input(false);
  readonly disabled = input(false);
  /** Accessible name of the list. */
  readonly label = input('');
  /** Reports the card that was just chosen. */
  readonly picked = output<PromptCardItem>();

  protected readonly copy = computed(() => (localeSignal(), { selected: t('aiCardSelected'), next: t('aiCardNext') }));
  protected readonly defaultLabel = computed(() => (localeSignal(), t('aiCardGroupTopics')));
  protected readonly emptyText = computed(() => (localeSignal(), t('aiCardEmpty')));

  protected pick(item: PromptCardItem): void {
    if (this.disabled()) return;
    const next = toggleChoice(this.selected(), item.id);
    this.selected.set(next);
    if (next) this.picked.emit(item);
  }
}
