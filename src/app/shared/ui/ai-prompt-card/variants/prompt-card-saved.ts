import { ChangeDetectionStrategy, Component, computed, input, model, output, signal } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { headingLevel } from '../../content-card/card-model';
import { ListGlyphComponent } from '../../list/list-glyph';
import { bumpUses, fillText, filterPrompts, toggleSaved, type PromptCardItem } from '../ai-prompt-card-model';
import { PROMPT_SAVED } from '../ai-prompt-card-samples';
import { PromptCardGridComponent } from '../prompt-card-grid';
import { PromptCardComponent } from '../prompt-card';

export interface PromptSavedChange {
  item: PromptCardItem;
  saved: boolean;
}

/**
 * Cards for prompts a person kept: title, a few lines of the prompt, a bookmark and how many times it was used.
 * The bookmark is a toggle button (`aria-pressed`, filled when kept) and "Use this prompt" counts one more use and
 * reports the prompt through `used`. A search box and a "saved only" chip narrow the list, and a line below says how
 * many are shown; when nothing matches the grid says so. `[(prompts)]` holds the list, so the page keeps the bookmarks
 * and counts. A status line (`aria-live`) announces each bookmark change and use. Nothing leaves the browser.
 */
@Component({
  selector: 'app-prompt-card-saved',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PromptCardGridComponent, PromptCardComponent, ListGlyphComponent],
  template: `
    <div class="ps-tools">
      <input
        class="e-input ps-search"
        type="search"
        autocomplete="off"
        [value]="query()"
        [disabled]="disabled()"
        [attr.aria-label]="copy().search"
        [placeholder]="copy().searchPlaceholder"
        (input)="query.set($any($event.target).value)"
      />
      <button
        type="button"
        class="ui-chip ui-press ps-chip"
        [class.is-active]="savedOnly()"
        [attr.aria-pressed]="savedOnly()"
        [disabled]="disabled()"
        (click)="savedOnly.set(!savedOnly())"
      >
        <app-list-glyph name="bookmark" [filled]="savedOnly()" />{{ copy().savedOnly }}
      </button>
    </div>
    <p class="ps-count" aria-live="polite">{{ resultsText() }}</p>
    <app-prompt-card-grid
      min="19rem"
      [label]="label() || copy().group"
      [loading]="loading()"
      [empty]="visible().length === 0"
      [emptyLabel]="prompts().length === 0 ? copy().empty : copy().noMatch"
      [skeletons]="4"
    >
      @for (item of visible(); track item.id; let i = $index) {
        <app-prompt-card [index]="i" [disabled]="disabled()">
          <article class="ps" [attr.aria-label]="item.title">
            <div class="ps-head">
              <div class="ps-title" role="heading" [attr.aria-level]="aria()">{{ item.title }}</div>
              <button
                type="button"
                class="ps-mark ui-motion ui-press"
                [class.is-on]="item.saved"
                [attr.aria-pressed]="!!item.saved"
                [attr.aria-label]="fill(copy().save, { title: item.title })"
                [disabled]="disabled()"
                (click)="toggle(item)"
              >
                <app-list-glyph name="bookmark" [filled]="!!item.saved" />
              </button>
            </div>
            <p class="ps-text">{{ item.text }}</p>
            <div class="ps-foot">
              <span class="ps-uses">{{ fill(copy().uses, { count: item.uses ?? 0 }) }}</span>
              <button
                type="button"
                class="e-btn e-outline ui-press ps-use"
                [attr.aria-label]="fill(copy().useNamed, { title: item.title })"
                [disabled]="disabled()"
                (click)="use(item)"
              >
                {{ copy().use }}
              </button>
            </div>
          </article>
        </app-prompt-card>
      }
    </app-prompt-card-grid>
    <span class="ui-visually-hidden" role="status" aria-live="polite">{{ status() }}</span>
  `,
  styles: `
    :host { display: grid; gap: var(--space-2-5); min-width: 0; }
    .ps-tools { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); min-width: 0; }
    .ps-search { flex: 1 1 14rem; min-width: 0; }
    .ps-chip { display: inline-flex; align-items: center; gap: var(--space-1-5); }
    .ps-count { margin: 0; color: var(--muted); font-size: var(--text-sm); }
    .ps { display: flex; flex-direction: column; gap: var(--space-2); min-width: 0; height: 100%; padding: var(--space-3-5) var(--space-4); }
    .ps-head { display: flex; align-items: flex-start; justify-content: space-between; gap: var(--space-2); min-width: 0; }
    .ps-title { color: var(--ink); font-size: var(--text-md); font-weight: 700; line-height: var(--leading-snug); overflow-wrap: anywhere; }
    .ps-mark {
      display: inline-grid;
      flex: none;
      place-items: center;
      width: 2.25rem;
      height: 2.25rem;
      margin: calc(var(--space-1) * -1) calc(var(--space-1) * -1) 0 0;
      border: 1px solid transparent;
      border-radius: var(--radius-md);
      background: none;
      color: var(--muted);
      font-size: 1.125rem;
      cursor: pointer;
    }
    .ps-mark:hover:not(:disabled) { border-color: var(--border-glass); color: var(--primary-bright); }
    .ps-mark.is-on { color: var(--primary-bright); }
    .ps-mark:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: 1px; }
    .ps-text { display: -webkit-box; margin: 0; overflow: hidden; color: var(--muted); font-size: var(--text-sm); line-height: var(--leading-snug); -webkit-box-orient: vertical; -webkit-line-clamp: 3; line-clamp: 3; }
    .ps-foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); margin-block-start: auto; padding-block-start: var(--space-1); }
    .ps-uses { color: var(--muted); font-size: var(--text-xs); font-variant-numeric: tabular-nums; }
    .ps-use { white-space: nowrap; }
  `,
})
export class PromptCardSavedComponent {
  /** The prompts. The block changes bookmarks and use counts in this list. */
  readonly prompts = model<readonly PromptCardItem[]>(PROMPT_SAVED);
  readonly loading = input(false);
  readonly disabled = input(false);
  /** Accessible name of the list. */
  readonly label = input('');
  /** Heading level of the card titles, 1 to 6. */
  readonly level = input(3);
  /** Reports the prompt a person chose to use (its count is already raised in `prompts`). */
  readonly used = output<PromptCardItem>();
  /** Reports a bookmark that was turned on or off. */
  readonly savedChange = output<PromptSavedChange>();

  protected readonly fill = fillText;
  protected readonly query = signal('');
  protected readonly savedOnly = signal(false);
  protected readonly status = signal('');
  protected readonly aria = computed(() => headingLevel(this.level()));
  protected readonly visible = computed(() => filterPrompts(this.prompts(), this.query(), this.savedOnly()));
  protected readonly resultsText = computed(() =>
    this.loading() ? '' : fillText(this.copy().results, { shown: this.visible().length, total: this.prompts().length }),
  );
  protected readonly copy = computed(() => (localeSignal(), {
    group: t('aiCardGroupSaved'),
    search: t('aiCardSearch'),
    searchPlaceholder: t('aiCardSearchPlaceholder'),
    savedOnly: t('aiCardSavedOnly'),
    results: t('aiCardResults'),
    save: t('aiCardSave'),
    uses: t('aiCardUses'),
    use: t('aiCardUse'),
    useNamed: t('aiCardUseNamed'),
    empty: t('aiCardEmpty'),
    noMatch: t('aiCardNoMatch'),
    savedMsg: t('aiCardSavedMsg'),
    unsavedMsg: t('aiCardUnsavedMsg'),
    usedMsg: t('aiCardUsedMsg'),
  }));

  protected toggle(item: PromptCardItem): void {
    if (this.disabled()) return;
    const next = toggleSaved(this.prompts(), item.id);
    this.prompts.set(next);
    const saved = !!next.find((p) => p.id === item.id)?.saved;
    this.status.set(fillText(saved ? this.copy().savedMsg : this.copy().unsavedMsg, { title: item.title }));
    this.savedChange.emit({ item: { ...item, saved }, saved });
  }

  protected use(item: PromptCardItem): void {
    if (this.disabled()) return;
    const next = bumpUses(this.prompts(), item.id);
    this.prompts.set(next);
    this.status.set(fillText(this.copy().usedMsg, { title: item.title }));
    this.used.emit(next.find((p) => p.id === item.id) ?? item);
  }
}
