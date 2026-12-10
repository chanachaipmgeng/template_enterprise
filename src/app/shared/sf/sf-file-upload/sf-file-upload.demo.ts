import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { sfCatalogOn, sfCatalogOptions } from '../sf-demo';
import { SfFileUploadComponent, SfFileUploadOptions } from './sf-file-upload';

@Component({
  selector: 'app-sf-file-upload-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfFileUploadComponent],
  template: `
    <div id="sf-upload-drop" class="drop">วางไฟล์จำลองที่นี่</div>
    <app-sf-file-upload
      allowedExtensions=".png,.jpg,.pdf"
      [maxFileSize]="2097152"
      [multiple]="multiple()"
      [autoUpload]="autoUpload()"
      [chunkUpload]="chunk()"
      dropArea="#sf-upload-drop"
      [mock]="true"
      [options]="options()"
      (uploaded)="note.set('อัปโหลดจำลอง: ' + $event)"
      (removed)="note.set('นำออกจำลอง: ' + $event)"
      (failed)="note.set('อัปโหลดไม่สำเร็จ')"
    />
    <p class="fine">{{ note() }}</p>
  `,
  styles: `
    .drop {
      margin-bottom: 8px;
      padding: 16px;
      border: 1px dashed var(--border-glass);
      border-radius: 12px;
      text-align: center;
    }
    .fine { margin: 8px 0 0; }
  `,
})
export class SfFileUploadDemo {
  protected readonly options = sfCatalogOptions<SfFileUploadOptions>();
  protected readonly multiple = sfCatalogOn('multiple', true);
  protected readonly autoUpload = sfCatalogOn('autoUpload', true);
  protected readonly chunk = sfCatalogOn('chunkUpload', false);
  protected readonly note = signal('ยังไม่ได้อัปโหลด — ใช้ที่อยู่จำลอง ไม่ยิงแบ็กเอนด์');
}
