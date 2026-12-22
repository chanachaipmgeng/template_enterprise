import { ChangeDetectionStrategy, Component, computed, effect, input, model, output, signal } from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';
import { formatFileSize } from '../file-size';
import { ListGlyphComponent } from '../list/list-glyph';
import { AI_IMAGE_LIMIT, checkImage, type ImageIssue } from './ai-dialog-model';

export interface ImageRejection {
  name: string;
  issue: ImageIssue;
}

/**
 * Reference image for the AI dialogs. A box to drop a file on (it lights up while one is over it) with a "choose file"
 * button that works from the keyboard. Only JPG, PNG and SVG up to 5 MB are taken; a refused file is named in an
 * alert. The picked file shows as a preview with its name and size and a remove button. The preview is a local object
 * URL that is released when the file changes or the box goes away, and nothing is uploaded.
 */
@Component({
  selector: 'app-ai-image-upload',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ListGlyphComponent],
  template: `
    <div
      class="iu"
      [class.is-over]="dragging()"
      [class.has-file]="!!file()"
      (dragenter)="onDrag($event, true)"
      (dragover)="onDrag($event, true)"
      (dragleave)="onDrag($event, false)"
      (drop)="onDrop($event)"
    >
      @if (file(); as picked) {
        <div class="iu-file ui-pop">
          <img class="iu-thumb" [src]="url()" [alt]="alt()" />
          <div class="iu-info">
            <span class="iu-name">{{ picked.name }}</span>
            <span class="iu-size">{{ size() }}</span>
          </div>
          <button type="button" class="iu-remove ui-motion ui-press" [attr.aria-label]="copy().remove" [attr.title]="copy().remove" (click)="remove()">
            <app-list-glyph name="close" />
          </button>
        </div>
      } @else {
        <span class="iu-icon" aria-hidden="true"><app-list-glyph name="image" /></span>
        <p class="iu-text">
          {{ copy().drop }}
          <button type="button" class="iu-choose ui-motion" (click)="picker.click()">{{ copy().choose }}</button>
        </p>
        <p class="iu-hint">{{ hint() }}</p>
      }
      <input
        #picker
        class="ui-visually-hidden"
        type="file"
        accept="image/jpeg,image/png,image/svg+xml,.jpg,.jpeg,.png,.svg"
        tabindex="-1"
        aria-hidden="true"
        (change)="onPick($event)"
      />
    </div>
    @if (error()) {
      <p class="iu-error ui-pop" role="alert">{{ error() }}</p>
    }
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .iu {
      display: grid;
      justify-items: center;
      gap: var(--space-1);
      padding: var(--space-4);
      border: 1px dashed var(--line);
      border-radius: var(--radius-md);
      text-align: center;
      transition: border-color var(--ui-dur) var(--ui-ease), background-color var(--ui-dur) var(--ui-ease);
    }
    .iu.is-over { border-color: var(--primary-bright); background: color-mix(in srgb, var(--primary-bright) 10%, transparent); }
    .iu.has-file { justify-items: stretch; padding: var(--space-2-5); }
    .iu-icon {
      display: inline-grid;
      place-items: center;
      width: 40px;
      height: 40px;
      border-radius: var(--radius-pill);
      background: color-mix(in srgb, var(--primary-bright) 14%, transparent);
      color: var(--primary-bright);
    }
    .iu-text { margin: 0; font-size: var(--text-sm); }
    .iu-choose {
      padding: 0;
      border: 0;
      background: transparent;
      color: var(--primary-bright);
      font: inherit;
      font-weight: 700;
      text-decoration: underline;
      cursor: pointer;
    }
    .iu-choose:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: 2px; border-radius: var(--radius-sm); }
    .iu-hint { margin: 0; color: var(--muted); font-size: var(--text-xs); }
    .iu-file { display: flex; align-items: center; gap: var(--space-3); min-width: 0; text-align: start; }
    .iu-thumb { flex: none; width: 56px; height: 56px; border-radius: var(--radius-md); object-fit: cover; background: var(--surface-glass); }
    .iu-info { display: grid; gap: var(--space-0-5); flex: 1; min-width: 0; }
    .iu-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 600; font-size: var(--text-sm); }
    .iu-size { color: var(--muted); font-size: var(--text-xs); font-variant-numeric: tabular-nums; }
    .iu-remove {
      display: inline-grid;
      place-items: center;
      flex: none;
      width: 32px;
      height: 32px;
      border: 0;
      border-radius: var(--radius-pill);
      background: transparent;
      color: var(--muted);
      cursor: pointer;
    }
    .iu-remove:hover { background: color-mix(in srgb, var(--ink) 12%, transparent); color: var(--ink); }
    .iu-remove:focus-visible { outline: 2px solid var(--primary-bright); outline-offset: 1px; }
    .iu-error { margin: var(--space-1-5) 0 0; color: var(--bad); font-size: var(--text-sm); }
  `,
})
export class AiImageUploadComponent {
  /** The chosen image. Two-way, so the dialog keeps it between steps. */
  readonly file = model<File | null>(null);
  /** Largest file in bytes. */
  readonly limit = input(AI_IMAGE_LIMIT);
  /** A file that was refused, with the reason. */
  readonly rejected = output<ImageRejection>();

  protected readonly dragging = signal(false);
  protected readonly error = signal('');
  protected readonly url = signal('');

  protected readonly copy = computed(
    () =>
      (localeSignal(),
      {
        drop: t('aiDlgDrop'),
        choose: t('aiDlgChoose'),
        formats: t('aiDlgFormats'),
        badType: t('aiDlgBadType'),
        badSize: t('aiDlgBadSize'),
        remove: t('aiDlgRemoveImage'),
        alt: t('aiDlgImageAlt'),
      }),
  );
  protected readonly hint = computed(() => this.copy().formats.replace('{size}', formatFileSize(this.limit())));
  protected readonly size = computed(() => formatFileSize(this.file()?.size ?? 0));
  protected readonly alt = computed(() => this.copy().alt.replace('{name}', this.file()?.name ?? ''));

  constructor() {
    effect((onCleanup) => {
      const picked = this.file();
      if (!picked) {
        this.url.set('');
        return;
      }
      const objectUrl = URL.createObjectURL(picked);
      this.url.set(objectUrl);
      onCleanup(() => URL.revokeObjectURL(objectUrl));
    });
  }

  protected remove(): void {
    this.file.set(null);
    this.error.set('');
  }

  protected onPick(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.take(input.files?.[0] ?? null);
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
    this.take(event.dataTransfer?.files?.[0] ?? null);
  }

  private take(picked: File | null): void {
    if (!picked) return;
    const issue = checkImage(picked, this.limit());
    if (issue) {
      const template = issue === 'type' ? this.copy().badType : this.copy().badSize;
      this.error.set(template.replace('{name}', picked.name).replace('{size}', formatFileSize(this.limit())));
      this.rejected.emit({ name: picked.name, issue });
      return;
    }
    this.error.set('');
    this.file.set(picked);
  }
}
