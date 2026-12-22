import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import {
  type BeforeSaveEventArgs,
  type Direction,
  ImageEditorComponent,
  type ImageEditorModel,
  ImageEditorModule,
} from '@syncfusion/ej2-angular-image-editor';
import { ThemeService } from '../../../core/theme.service';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { registerEditorThai } from '../sf-editor-l10n';
import { applyUnboundOptions } from '../sf-options';

registerEditorThai();

export type SfImageFlip = 'Horizontal' | 'Vertical';
export type SfImageMime = 'image/png' | 'image/jpeg';

export interface SfImageExport {
  fileName: string;
  fileType: string;
  base64: string | null;
}

export const SF_IMAGE_DEFAULT_TOOLBAR = [
  'Crop',
  'Transform',
  'Finetune',
  'Filter',
  'Annotate',
  'ZoomIn',
  'ZoomOut',
  'Undo',
  'Redo',
  'Open',
  'Reset',
  'Save',
] as const;

const BOUND = [
  'height',
  'width',
  'theme',
  'toolbar',
  'allowUndoRedo',
  'cssClass',
  'disabled',
  'zoomSettings',
  'finetuneSettings',
  'selectionSettings',
] as const;

@Component({
  selector: 'app-sf-image-editor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ImageEditorModule, MotionWrapperComponent],
  template: `
    <app-motion-wrapper [config]="motion()" variant="none">
      <ejs-imageeditor
        #editor
        [height]="resolvedHeight()"
        [width]="resolvedWidth()"
        [theme]="resolvedTheme()"
        [toolbar]="resolvedToolbar()"
        [allowUndoRedo]="resolvedUndo()"
        [disabled]="resolvedDisabled()"
        [cssClass]="resolvedCssClass()"
        (created)="onCreated()"
        (beforeSave)="onBeforeSave($event)"
      />
    </app-motion-wrapper>
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
      min-width: 0;
    }
  `,
})
export class SfImageEditorComponent {
  private readonly theme = inject(ThemeService);
  private readonly editor = viewChild<ImageEditorComponent>('editor');
  private readonly ready = signal(false);
  private openedSrc = '';

  readonly src = input('');
  readonly height = input('420px');
  readonly width = input('100%');
  readonly toolbar = input<readonly string[] | null>(null);
  readonly allowUndoRedo = input(true);
  readonly disabled = input(false);
  readonly cssClass = input('');
  readonly motion = input<MotionInput>('none');
  /** Any ImageEditor property. Wins over the matching first-class input. */
  readonly options = input<Partial<ImageEditorModel>>({});
  readonly exported = output<SfImageExport>();

  protected readonly resolvedHeight = computed(() => this.options().height ?? this.height());
  protected readonly resolvedWidth = computed(() => this.options().width ?? this.width());
  protected readonly resolvedTheme = computed(() => this.options().theme ?? this.theme.sfTheme());
  protected readonly resolvedUndo = computed(
    () => this.options().allowUndoRedo ?? this.allowUndoRedo(),
  );
  protected readonly resolvedDisabled = computed(() => this.options().disabled ?? this.disabled());
  protected readonly resolvedCssClass = computed(() => this.options().cssClass ?? this.cssClass());
  protected readonly resolvedToolbar = computed(() => {
    const toolbar = this.options().toolbar ?? this.toolbar();
    return toolbar ? [...toolbar] : [...SF_IMAGE_DEFAULT_TOOLBAR];
  });
  protected readonly resolvedSrc = computed(() => this.src());

  constructor() {
    effect(() => {
      const editor = this.editor();
      const src = this.resolvedSrc();
      if (!this.ready() || !editor) return;
      applyUnboundOptions(editor, this.options(), BOUND);
      if (!src || src === this.openedSrc) return;
      this.openedSrc = src;
      try {
        editor.open(src);
      } catch {
        this.openedSrc = '';
      }
    });
  }

  imageEditor(): ImageEditorComponent | undefined {
    return this.editor();
  }

  crop(): boolean {
    return this.editor()?.crop() ?? false;
  }

  rotate(degree: number): boolean {
    return this.editor()?.rotate(degree) ?? false;
  }

  flip(direction: SfImageFlip): void {
    this.editor()?.flip(direction as Direction);
  }

  undo(): void {
    this.editor()?.undo();
  }

  redo(): void {
    this.editor()?.redo();
  }

  zoom(factor: number): void {
    this.editor()?.zoom(factor);
  }

  /** Canvas pixels as a data URL. Does not download a file. */
  exportBase64(mime: SfImageMime = 'image/png', quality = 0.92): string | null {
    const editor = this.editor();
    if (!editor || typeof document === 'undefined') return null;
    try {
      const data = editor.getImageData(true);
      if (!data?.width || !data.height) return null;
      const canvas = document.createElement('canvas');
      canvas.width = data.width;
      canvas.height = data.height;
      const context = canvas.getContext('2d');
      if (!context) return null;
      context.putImageData(data, 0, 0);
      return canvas.toDataURL(mime, quality);
    } catch {
      return null;
    }
  }

  async exportBlob(mime: SfImageMime = 'image/png', quality = 0.92): Promise<Blob | null> {
    const dataUrl = this.exportBase64(mime, quality);
    if (!dataUrl) return null;
    const response = await fetch(dataUrl);
    return response.blob();
  }

  protected onCreated(): void {
    this.ready.set(true);
  }

  protected onBeforeSave(args: BeforeSaveEventArgs): void {
    const mime = String(args.fileType).toLowerCase() === 'jpeg' ? 'image/jpeg' : 'image/png';
    this.exported.emit({
      fileName: args.fileName,
      fileType: String(args.fileType),
      base64: this.exportBase64(mime, args.imageQuality ?? 0.92),
    });
  }
}
