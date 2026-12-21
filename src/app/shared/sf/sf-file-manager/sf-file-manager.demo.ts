import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { FileManagerModel } from '@syncfusion/ej2-filemanager';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { SfFileEntry, SfFileManagerComponent, sfMemoryFileSystem } from './sf-file-manager';

const FILES: SfFileEntry[] = [
  { id: 'root', name: 'เอกสาร', isFile: false, hasChild: true, size: 0, type: '' },
  { id: 'guides', name: 'คู่มือ', parentId: 'root', isFile: false, hasChild: true, size: 0, type: '' },
  { id: 'start', name: 'เริ่มต้น.txt', parentId: 'guides', isFile: true, size: 1280, type: '.txt' },
  { id: 'policy', name: 'นโยบาย.pdf', parentId: 'root', isFile: true, size: 48120, type: '.pdf' },
];

@Component({
  selector: 'app-sf-file-manager-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfFileManagerComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="รายละเอียด">
        <app-sf-file-manager [files]="files" view="Details" height="360px" motion="none" [options]="options()" />
        <p class="fine">ไฟล์อยู่ในหน่วยความจำ ไม่มีการเรียกเซิร์ฟเวอร์</p>
      </app-catalog-variant>
      <app-catalog-variant label="ไอคอนใหญ่">
        <app-sf-file-manager [files]="iconFiles" view="LargeIcons" height="300px" motion="none" />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    .fine { margin: var(--space-2) 0 0; }
  `,
})
export class SfFileManagerCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly files = sfMemoryFileSystem(FILES);
  protected readonly iconFiles = sfMemoryFileSystem(FILES);
  protected readonly options = computed(() => this.ctx.options() as Partial<FileManagerModel>);
}
