import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { type PromptCardItem } from '../ai-prompt-card-model';
import { PROMPT_COMPACT } from '../ai-prompt-card-samples';
import { PromptCardIconComponent } from '../prompt-card-icon';
import { PromptCardGridComponent } from '../prompt-card-grid';
import { PromptCardComponent } from '../prompt-card';

let nextCompactId = 1;

/**
 * Small cards with an icon, a title and one line of the prompt (the full text is the tooltip and the screen reader
 * description). They work as one choice among several: each card is a native radio button inside a label, so Tab enters
 * the group, the arrow keys move the choice and the browser handles the rest. The chosen card has an accent border and the
 * tag "Selected". `[(selected)]` holds the id and `picked` reports each new choice. `disabled`, `loading` and an empty
 * `items` behave as on the other blocks.
 */
@Component({
  selector: 'app-prompt-card-compact',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PromptCardGridComponent, PromptCardComponent, PromptCardIconComponent],
  template: `
    <app-prompt-card-grid
      min="14rem"
      groupRole="radiogroup"
      [label]="label() || defaultLabel()"
      [loading]="loading()"
      [empty]="items().length === 0"
      [emptyLabel]="emptyText()"
      [skeletons]="3"
    >
      @for (item of items(); track item.id; let i = $index) {
        <app-prompt-card [index]="i" itemRole="none" [selected]="selected() === item.id" [disabled]="disabled()">
          <label class="pk ui-press" [attr.title]="item.text">
            <input
              class="pk-radio ui-visually-hidden"
              type="radio"
              [name]="group"
              [value]="item.id"
              [checked]="selected() === item.id"
              [disabled]="disabled()"
              [attr.aria-labelledby]="group + '-t-' + item.id"
              [attr.aria-describedby]="group + '-d-' + item.id"
              (change)="pick(item)"
            />
            <app-prompt-card-icon [glyph]="item.glyph" [tone]="item.tone" [small]="true" />
            <span class="pk-body">
              <span class="pk-title" [id]="group + '-t-' + item.id">{{ item.title }}</span>
              <span class="pk-text" [id]="group + '-d-' + item.id">{{ item.text }}</span>
            </span>
            @if (selected() === item.id) {
              <span class="ui-tag pk-tag ui-pop" aria-hidden="true">{{ copy().selected }}</span>
            }
          </label>
        </app-prompt-card>
      }
    </app-prompt-card-grid>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .pk { display: flex; align-items: center; gap: var(--space-2-5); min-width: 0; padding: var(--space-2-5) var(--space-3); cursor: pointer; }
    .pk:has(:disabled) { cursor: not-allowed; }
    .pk-body { display: grid; flex: 1 1 auto; gap: var(--space-0-5); min-width: 0; }
    .pk-title { overflow: hidden; font-size: var(--text-sm); font-weight: 700; line-height: var(--leading-snug); text-overflow: ellipsis; white-space: nowrap; }
    .pk-text { display: -webkit-box; overflow: hidden; color: var(--muted); font-size: var(--text-xs); line-height: var(--leading-snug); -webkit-box-orient: vertical; -webkit-line-clamp: 1; line-clamp: 1; }
    .pk-tag { --tag-tone: var(--primary-bright); }
  `,
})
export class PromptCardCompactComponent {
  readonly items = input<readonly PromptCardItem[]>(PROMPT_COMPACT);
  /** Id of the chosen card, or `''`. */
  readonly selected = model('');
  readonly loading = input(false);
  readonly disabled = input(false);
  /** Accessible name of the group. */
  readonly label = input('');
  /** Reports each card that becomes the choice. */
  readonly picked = output<PromptCardItem>();

  protected readonly group = `pk-${nextCompactId++}`;
  protected readonly copy = computed(() => (localeSignal(), { selected: t('aiCardSelected') }));
  protected readonly defaultLabel = computed(() => (localeSignal(), t('aiCardGroupCompact')));
  protected readonly emptyText = computed(() => (localeSignal(), t('aiCardEmpty')));

  protected pick(item: PromptCardItem): void {
    if (this.disabled() || this.selected() === item.id) return;
    this.selected.set(item.id);
    this.picked.emit(item);
  }
}
