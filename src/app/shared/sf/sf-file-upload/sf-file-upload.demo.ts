import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { sfCatalogOn, sfCatalogOptions } from '../sf-demo';
import { SfFileUploadComponent, SfFileUploadOptions } from './sf-file-upload';

@Component({
  selector: 'app-sf-file-upload-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfFileUploadComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="ปกติ">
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
      </app-catalog-variant>
      <app-catalog-variant label="ไฟล์เดียว · อัปเอง">
        <div id="sf-upload-drop-single" class="drop">วางได้ครั้งละหนึ่งไฟล์</div>
        <app-sf-file-upload
          allowedExtensions=".png,.jpg,.pdf"
          [maxFileSize]="2097152"
          [multiple]="false"
          [autoUpload]="false"
          dropArea="#sf-upload-drop-single"
          [mock]="true"
          (uploaded)="singleNote.set('อัปโหลดจำลอง: ' + $event)"
          (removed)="singleNote.set('นำออกจำลอง: ' + $event)"
          (failed)="singleNote.set('อัปโหลดไม่สำเร็จ')"
        />
        <p class="fine">{{ singleNote() }}</p>
      </app-catalog-variant>
      <app-catalog-variant label="ปิดใช้">
        <app-sf-file-upload
          allowedExtensions=".pdf"
          [multiple]="false"
          [autoUpload]="false"
          [disabled]="true"
          [mock]="true"
        />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    .drop {
      margin-bottom: var(--space-2);
      padding: var(--space-4);
      border: 1px dashed var(--border-glass);
      border-radius: var(--radius-md);
      text-align: center;
    }
    .fine { margin: var(--space-2) 0 0; color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class SfFileUploadDemo {
  protected readonly options = sfCatalogOptions<SfFileUploadOptions>();
  protected readonly multiple = sfCatalogOn('multiple', true);
  protected readonly autoUpload = sfCatalogOn('autoUpload', true);
  protected readonly chunk = sfCatalogOn('chunkUpload', false);
  protected readonly note = signal('ยังไม่ได้อัปโหลด — ใช้ที่อยู่จำลอง ไม่ยิงแบ็กเอนด์');
  protected readonly singleNote = signal('เลือกไฟล์แล้วกดอัปโหลด — ใช้ที่อยู่จำลอง');
}
