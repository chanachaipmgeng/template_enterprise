import { ChangeDetectionStrategy, Component, computed, effect, input, output, viewChild } from '@angular/core';
import { UploaderComponent, UploaderModule } from '@syncfusion/ej2-angular-inputs';
import type { AsyncSettingsModel, UploaderModel } from '@syncfusion/ej2-inputs';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { sfPassThrough, sfPickOption } from '../sf-options';
import { SF_FILE_UPLOAD_MOCK_REMOVE, SF_FILE_UPLOAD_MOCK_SAVE, retainSfFileUploadMock } from './sf-file-upload-mock';

export interface SfFileUploadOptions extends Partial<UploaderModel> {
  /** When true, save/remove stay on the in-memory mock and never leave the browser. */
  mock?: boolean;
  chunkUpload?: boolean;
  motion?: MotionInput;
}

const BOUND = [
  'allowedExtensions',
  'maxFileSize',
  'minFileSize',
  'multiple',
  'autoUpload',
  'enabled',
  'dropArea',
  'asyncSettings',
  'cssClass',
  'mock',
  'chunkUpload',
  'motion',
] as const;

@Component({
  selector: 'app-sf-file-upload',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [UploaderModule, MotionWrapperComponent],
  template: `
    <app-motion-wrapper [config]="motion()" variant="none">
      <ejs-uploader
        #box
        [allowedExtensions]="pick('allowedExtensions', allowedExtensions())"
        [maxFileSize]="pick('maxFileSize', maxFileSize())"
        [minFileSize]="pick('minFileSize', minFileSize())"
        [multiple]="pick('multiple', multiple())"
        [autoUpload]="pick('autoUpload', autoUpload())"
        [enabled]="pick('enabled', !disabled())"
        [dropArea]="resolvedDrop()"
        [asyncSettings]="asyncSettings()"
        [cssClass]="pick('cssClass', cssClass())"
        (success)="onSuccess($event)"
        (failure)="failed.emit($event)"
      />
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: block; width: 100%; }
  `,
})
export class SfFileUploadComponent {
  readonly allowedExtensions = input('');
  readonly maxFileSize = input(30_000_000);
  readonly minFileSize = input(0);
  readonly multiple = input(true);
  readonly autoUpload = input(true);
  readonly chunkUpload = input(false);
  readonly dropArea = input('');
  readonly saveUrl = input('');
  readonly removeUrl = input('');
  readonly disabled = input(false);
  readonly mock = input(false);
  readonly cssClass = input('');
  readonly motion = input<MotionInput>('none');
  readonly options = input<SfFileUploadOptions>({});
  readonly uploaded = output<string>();
  readonly removed = output<string>();
  readonly failed = output<unknown>();

  private readonly box = viewChild<UploaderComponent>('box');

  protected readonly asyncSettings = computed<AsyncSettingsModel>(() => {
    const options = this.options();
    const fromOptions = options.asyncSettings ?? {};
    const chunk = fromOptions.chunkSize ?? ((options.chunkUpload ?? this.chunkUpload()) ? 1_048_576 : 0);
    const mock = options.mock ?? this.mock();
    if (mock) {
      return {
        ...fromOptions,
        chunkSize: chunk,
        saveUrl: SF_FILE_UPLOAD_MOCK_SAVE,
        removeUrl: SF_FILE_UPLOAD_MOCK_REMOVE,
      };
    }
    return {
      saveUrl: this.saveUrl(),
      removeUrl: this.removeUrl(),
      chunkSize: chunk,
      ...fromOptions,
    };
  });

  constructor() {
    effect((onCleanup) => {
      const mock = this.options().mock ?? this.mock();
      if (!mock) return;
      onCleanup(retainSfFileUploadMock());
    });
    effect(() => {
      sfPassThrough(this.box(), this.options(), BOUND);
    });
  }

  protected pick<K extends keyof UploaderModel>(key: K, fallback: UploaderModel[K]): UploaderModel[K] {
    return sfPickOption(this.options(), key, fallback);
  }

  protected resolvedDrop(): string | HTMLElement | undefined {
    return this.options().dropArea || this.dropArea() || undefined;
  }

  protected onSuccess(event: { file?: { name?: string }; operation?: string }): void {
    const name = event.file?.name ?? '';
    if (event.operation === 'remove') this.removed.emit(name);
    else this.uploaded.emit(name);
  }
}
