import { ChangeDetectionStrategy, Component, DestroyRef, computed, effect, inject, input, model, output, signal, untracked } from '@angular/core';
import { copyText } from '../../../../core/clipboard';
import { localeSignal, t } from '../../../../core/i18n';
import { ShellNotice } from '../../../../core/shell-notice';
import { FormFieldComponent } from '../../form-field/form-field';
import { ListGlyphComponent } from '../../list/list-glyph';
import { ModalActionsComponent } from '../../modal/modal-actions';
import { ModalFormComponent } from '../../modal/modal-form';
import { ModalComponent } from '../../modal/modal';
import { shareUrl, type ShareScope } from '../ai-dialog-model';

export interface AiShare {
  scope: ShareScope;
  url: string;
}

let nextShareId = 1;

/**
 * "Create a public page to share": pick how much of the chat to share (this answer only, or the whole chat), make a link,
 * see it in a read-only box with a copy button, then create the public page. Changing the choice drops a link that was
 * already made, so the address always matches what is shared. The creating step stays disabled until there is a link,
 * and a note says that anyone with the link can see the page. The address here is made up locally; a real page makes
 * the public page itself when it handles `created`.
 */
@Component({
  selector: 'app-ai-share-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ModalComponent, ModalActionsComponent, ModalFormComponent, FormFieldComponent, ListGlyphComponent],
  template: `
    <app-modal #m [(open)]="open" [title]="copy().title" [subtitle]="copy().subtitle" size="sm">
      @if (m.mounted()) {
        <app-modal-form>
          <fieldset class="sh-scope">
            <legend class="sh-legend">{{ copy().legend }}</legend>
            @for (option of options(); track option.id) {
              <label class="sh-option ui-motion" [class.is-on]="scope() === option.id">
                <input type="radio" [name]="groupName" [value]="option.id" [checked]="scope() === option.id" (change)="choose(option.id)" />
                <span class="sh-option-text">
                  <span class="sh-option-title">{{ option.text }}</span>
                  <span class="sh-option-sub">{{ option.hint }}</span>
                </span>
              </label>
            }
          </fieldset>
          <app-form-field [label]="copy().link" [controlId]="linkId">
            <div class="sh-link">
              <input class="e-input sh-input" type="text" readonly [id]="linkId" [value]="url()" [placeholder]="copy().linkPlaceholder" />
              @if (url()) {
                <button type="button" class="e-btn ui-press sh-btn" (click)="copyLink()">
                  <app-list-glyph [name]="copied() ? 'check' : 'copy'" />{{ copied() ? copy().copied : copy().copy }}
                </button>
              } @else {
                <button type="button" class="e-btn e-outline ui-press sh-btn" (click)="createLink()">
                  <app-list-glyph name="link" />{{ copy().createLink }}
                </button>
              }
            </div>
          </app-form-field>
          <p class="sh-warn">{{ copy().warning }}</p>
          <span class="ui-visually-hidden" role="status" aria-live="polite">{{ status() }}</span>
        </app-modal-form>
      }
      @if (m.mounted()) {
        <app-modal-actions footer [submitLabel]="copy().create" [disabled]="!url()" (cancelled)="m.close()" (submitted)="submit(m)" />
      }
    </app-modal>
  `,
  styles: `
    .sh-scope { display: grid; gap: var(--space-2); min-width: 0; margin: 0; padding: 0; border: 0; }
    .sh-legend { padding: 0; margin-bottom: var(--space-1); font-size: var(--text-sm); font-weight: 600; }
    .sh-option { display: flex; align-items: flex-start; gap: var(--space-2-5); padding: var(--space-2-5) var(--space-3); border: 1px solid var(--line); border-radius: var(--radius-md); cursor: pointer; }
    .sh-option:hover { border-color: var(--primary-bright); }
    .sh-option.is-on { border-color: var(--primary-bright); background: color-mix(in srgb, var(--primary-bright) 10%, transparent); }
    .sh-option:has(input:focus-visible) { outline: 2px solid var(--primary-bright); outline-offset: 2px; }
    .sh-option input { flex: none; margin-top: var(--space-0-5); accent-color: var(--primary-bright); }
    .sh-option-text { display: grid; gap: var(--space-0-5); min-width: 0; }
    .sh-option-title { font-size: var(--text-sm); font-weight: 600; }
    .sh-option-sub { color: var(--muted); font-size: var(--text-xs); }
    .sh-link { display: flex; flex-wrap: wrap; gap: var(--space-2); }
    .sh-input { flex: 1 1 12rem; min-width: 0; }
    .sh-btn { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-1-5); }
    .sh-warn { margin: 0; color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class AiShareDialogComponent {
  private readonly notice = inject(ShellNotice);

  readonly open = model(false);
  /** What is being shared, so the same answer always gets the same address. */
  readonly seed = input('demo');
  readonly created = output<AiShare>();

  protected readonly groupName = `sh-scope-${nextShareId}`;
  protected readonly linkId = `sh-link-${nextShareId++}`;
  protected readonly scope = signal<ShareScope>('prompt');
  protected readonly url = signal('');
  protected readonly copied = signal(false);
  protected readonly status = signal('');
  private copiedTimer: ReturnType<typeof setTimeout> | undefined;

  protected readonly copy = computed(() => (localeSignal(), {
    title: t('aiDlgShareTitle'),
    subtitle: t('aiDlgShareSubtitle'),
    legend: t('aiDlgShareLegend'),
    link: t('aiDlgShareLink'),
    linkPlaceholder: t('aiDlgShareLinkPlaceholder'),
    createLink: t('aiDlgShareCreateLink'),
    copy: t('chatCopy'),
    copied: t('chatCopied'),
    warning: t('aiDlgShareWarning'),
    create: t('aiDlgShareCreate'),
    linkReady: t('aiDlgShareLinkReady'),
  }));
  protected readonly options = computed(() => (localeSignal(), [
    { id: 'prompt' as const, text: t('aiDlgSharePrompt'), hint: t('aiDlgSharePromptHint') },
    { id: 'chat' as const, text: t('aiDlgShareChat'), hint: t('aiDlgShareChatHint') },
  ]));

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.copiedTimer));
    effect(() => {
      if (this.open()) {
        untracked(() => {
          this.scope.set('prompt');
          this.url.set('');
          this.copied.set(false);
          this.status.set('');
        });
      }
    });
  }

  protected choose(scope: ShareScope): void {
    if (scope === this.scope()) return;
    this.scope.set(scope);
    this.url.set('');
    this.copied.set(false);
    this.status.set('');
  }

  protected createLink(): void {
    this.url.set(shareUrl(this.scope(), this.seed()));
    this.status.set(this.copy().linkReady);
  }

  protected async copyLink(): Promise<void> {
    if (await copyText(this.url())) {
      this.copied.set(true);
      clearTimeout(this.copiedTimer);
      this.copiedTimer = setTimeout(() => this.copied.set(false), 1500);
    } else {
      this.notice.warning(t('chatCopyFail'));
    }
  }

  protected submit(frame: ModalComponent): void {
    if (!this.url()) return;
    this.created.emit({ scope: this.scope(), url: this.url() });
    frame.close();
  }
}
