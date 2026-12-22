import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, input, output, signal } from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';
import { SfButtonComponent } from '../../sf/sf-button/sf-button';
import { PersonAvatarComponent } from '../person-avatar/person-avatar';

const MAX_BYTES = 2 * 1024 * 1024;

/**
 * Profile photo picker: the avatar (initials until a picture is chosen), an upload button and a remove button.
 * The picture is previewed from a local object URL and never leaves the browser; `picked` hands the `File` to the page.
 */
@Component({
  selector: 'app-modal-photo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PersonAvatarComponent, SfButtonComponent],
  template: `
    <div class="mp">
      <span class="mp-avatar ui-pop" [class.has-photo]="!!preview()">
        <app-person-avatar [personId]="personId()" [name]="name()" [avatarUrl]="preview()" size="xl" />
      </span>
      <div class="mp-side">
        <div class="mp-buttons">
          <app-sf-button [content]="copy().upload" [stateMotion]="true" (clicked)="file.click()" />
          @if (preview()) {
            <app-sf-button [content]="copy().remove" variant="flat" [stateMotion]="true" (clicked)="clear()" />
          }
        </div>
        <p class="mp-hint" [class.is-error]="!!error()" [attr.role]="error() ? 'alert' : null">{{ error() || copy().hint }}</p>
      </div>
      <input #file type="file" class="ui-visually-hidden" accept="image/*" [attr.aria-label]="copy().upload" (change)="onPick($event)" />
    </div>
  `,
  styles: `
    :host { display: block; }
    .mp { display: flex; align-items: center; gap: var(--space-4); }
    .mp-avatar { display: inline-flex; border-radius: var(--radius-pill); box-shadow: 0 0 0 3px color-mix(in srgb, var(--primary-bright) 22%, transparent); }
    .mp-side { display: grid; gap: var(--space-1-5); min-width: 0; }
    .mp-buttons { display: flex; flex-wrap: wrap; gap: var(--space-2); }
    .mp-hint { margin: 0; color: var(--muted); font-size: var(--text-xs); }
    .mp-hint.is-error { color: var(--bad); }
  `,
})
export class ModalPhotoComponent {
  private readonly destroyRef = inject(DestroyRef);

  readonly name = input('');
  readonly personId = input('');
  readonly picked = output<File | null>();

  protected readonly preview = signal('');
  protected readonly error = signal('');
  protected readonly copy = computed(() => (localeSignal(), {
    upload: t('modalPhotoUpload'),
    remove: t('modalPhotoRemove'),
    hint: t('modalPhotoHint'),
    tooBig: t('modalPhotoTooBig'),
  }));

  constructor() {
    this.destroyRef.onDestroy(() => this.revoke());
  }

  protected onPick(event: Event): void {
    const field = event.target as HTMLInputElement;
    const file = field.files?.[0];
    field.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/') || file.size > MAX_BYTES) {
      this.error.set(this.copy().tooBig);
      return;
    }
    this.error.set('');
    this.revoke();
    this.preview.set(URL.createObjectURL(file));
    this.picked.emit(file);
  }

  protected clear(): void {
    this.revoke();
    this.preview.set('');
    this.error.set('');
    this.picked.emit(null);
  }

  private revoke(): void {
    const url = this.preview();
    if (url) URL.revokeObjectURL(url);
  }
}
