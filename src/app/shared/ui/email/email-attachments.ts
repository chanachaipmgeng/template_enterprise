import { ChangeDetectionStrategy, Component, computed, input, model, output, signal } from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';
import { formatFileSize } from '../file-size';
import { ListGlyphComponent } from '../list/list-glyph';
import { EMAIL_ATTACH_LIMIT, addAttachments, attachmentsSize, attachmentsUsed, type EmailAttachment } from './email-model';

let nextFileId = 1;

/**
 * Attachments of a message. Files come from the button or from dropping onto the box (the box lights up while a file
 * is over it). Each file is a chip with its size and a remove button, and a meter shows how much of the limit is used.
 * A file that would go over the limit is not added; the box names it in an alert. Only names and sizes are kept here,
 * the page uploads the real files when it sends.
 */
@Component({
  selector: 'app-email-attachments',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ListGlyphComponent],
  template: `
    <div
      class="ea"
      [class.is-over]="dragging()"
      (dragenter)="onDrag($event, true)"
      (dragover)="onDrag($event, true)"
      (dragleave)="onDrag($event, false)"
      (drop)="onDrop($event)"
    >
      <div class="ea-bar">
        <button type="button" class="ea-add ui-motion ui-press" (click)="picker.click()">
          <app-list-glyph name="attach" />{{ copy().attach }}
        </button>
        <span class="ea-hint">{{ hint() }}</span>
        <input #picker class="ui-visually-hidden" type="file" multiple tabindex="-1" aria-hidden="true" (change)="onPick($event)" />
      </div>

      @if (files().length) {
        <ul class="ea-list">
          @for (file of files(); track file.id) {
            <li class="ea-file ui-pop" animate.leave="ui-leave">
              <span class="ea-icon" aria-hidden="true"><app-list-glyph name="doc" /></span>
              <span class="ea-name">{{ file.name }}</span>
              <span class="ea-size">{{ size(file.size) }}</span>
              <button type="button" class="ea-remove ui-motion" [attr.aria-label]="removeLabel(file.name)" (click)="remove(file.id)">
                <app-list-glyph name="close" />
              </button>
            </li>
          }
        </ul>
        <div class="ea-meter" role="meter" aria-valuemin="0" [attr.aria-valuemax]="limit()" [attr.aria-valuenow]="used()" [attr.aria-label]="usedText()">
          <span class="ea-fill" [style.width.%]="percent()" [class.is-high]="percent() > 85"></span>
        </div>
        <span class="ea-used">{{ usedText() }}</span>
      }

      @if (tooBig()) {
        <p class="ea-error ui-pop" role="alert">{{ tooBig() }}</p>
      }
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .ea { display: grid; gap: var(--space-2); padding: var(--space-2-5); border: 1px dashed var(--line); border-radius: var(--radius-md); transition: border-color var(--ui-dur) var(--ui-ease), background-color var(--ui-dur) var(--ui-ease); }
    .ea.is-over { border-color: var(--primary-bright); background: color-mix(in srgb, var(--primary-bright) 10%, transparent); }
    .ea-bar { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2-5); }
    .ea-add {
      display: inline-flex;
      align-items: center;
      gap: var(--space-1-5);
      padding: var(--space-1-5) var(--space-3);
      border: 1px solid var(--line);
      border-radius: var(--radius-pill);
      background: transparent;
      color: var(--ink);
      font: inherit;
      font-size: var(--text-sm);
      cursor: pointer;
    }
    .ea-add:hover { border-color: var(--primary-bright); background: color-mix(in srgb, var(--primary-bright) 10%, transparent); }
    .ea-add:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: 2px; }
    .ea-hint { color: var(--muted); font-size: var(--text-sm); }
    .ea-list { display: flex; flex-wrap: wrap; gap: var(--space-2); margin: 0; padding: 0; list-style: none; }
    .ea-file {
      display: inline-flex;
      align-items: center;
      gap: var(--space-2);
      max-width: 100%;
      padding: var(--space-1) var(--space-1) var(--space-1) var(--space-2-5);
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-md);
      background: var(--surface-glass);
      font-size: var(--text-sm);
    }
    .ea-icon { display: inline-flex; color: var(--primary-bright); }
    .ea-name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 16rem; }
    .ea-size { color: var(--muted); font-size: var(--text-xs); font-variant-numeric: tabular-nums; }
    .ea-remove {
      display: inline-grid;
      place-items: center;
      width: 24px;
      height: 24px;
      border: 0;
      border-radius: var(--radius-pill);
      background: transparent;
      color: var(--muted);
      cursor: pointer;
    }
    .ea-remove:hover { background: color-mix(in srgb, var(--ink) 12%, transparent); color: var(--ink); }
    .ea-remove:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: 1px; }
    .ea-meter { height: 4px; border-radius: var(--radius-pill); background: color-mix(in srgb, var(--ink) 12%, transparent); overflow: hidden; }
    .ea-fill { display: block; height: 100%; border-radius: inherit; background: var(--primary-bright); transition: width calc(var(--ui-dur) * 1.5) var(--ui-ease); }
    .ea-fill.is-high { background: var(--bad); }
    .ea-used { color: var(--muted); font-size: var(--text-xs); }
    .ea-error { margin: 0; color: var(--bad); font-size: var(--text-sm); }
  `,
})
export class EmailAttachmentsComponent {
  readonly files = model<readonly EmailAttachment[]>([]);
  /** Largest total size in bytes. */
  readonly limit = input(EMAIL_ATTACH_LIMIT);
  /** Names of files left out for being over the limit, sent each time some are refused. */
  readonly rejected = output<readonly string[]>();

  protected readonly dragging = signal(false);
  protected readonly tooBig = signal('');
  protected readonly copy = computed(
    () =>
      (localeSignal(),
      {
        attach: t('emailAttach'),
        hint: t('emailAttachHint'),
        remove: t('emailAttachRemove'),
        tooBig: t('emailAttachTooBig'),
        used: t('emailAttachUsed'),
      }),
  );
  protected readonly used = computed(() => attachmentsSize(this.files()));
  protected readonly percent = computed(() => Math.round(attachmentsUsed(this.files(), this.limit()) * 100));
  protected readonly hint = computed(() => this.copy().hint.replace('{size}', formatFileSize(this.limit())));
  protected readonly usedText = computed(() =>
    this.copy().used.replace('{used}', formatFileSize(this.used())).replace('{size}', formatFileSize(this.limit())),
  );

  protected size(bytes: number): string {
    return formatFileSize(bytes);
  }

  protected removeLabel(name: string): string {
    return this.copy().remove.replace('{name}', name);
  }

  protected remove(id: string): void {
    this.files.set(this.files().filter((file) => file.id !== id));
    this.tooBig.set('');
  }

  protected onPick(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.take([...(input.files ?? [])]);
    input.value = '';
  }

  protected onDrag(event: DragEvent, over: boolean): void {
    if (!event.dataTransfer?.types.includes('Files')) return;
    event.preventDefault();
    this.dragging.set(over);
  }

  protected onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(false);
    this.take([...(event.dataTransfer?.files ?? [])]);
  }

  private take(picked: readonly File[]): void {
    if (picked.length === 0) return;
    const result = addAttachments(
      this.files(),
      picked.map((file) => ({ name: file.name, size: file.size })),
      () => `file-${nextFileId++}`,
      this.limit(),
    );
    this.files.set(result.attachments);
    if (result.rejected.length) {
      this.tooBig.set(this.copy().tooBig.replace('{names}', result.rejected.join(', ')));
      this.rejected.emit(result.rejected);
    } else {
      this.tooBig.set('');
    }
  }
}
