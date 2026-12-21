import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { catalogOn, type SfCatalogToggleSource } from '../sf-catalog-demo';
import { SfImageEditorComponent } from './sf-image-editor';

/**
 * Registry toggles, all boolean and without an option key:
 * crop, transform, finetune, filters, annotations, zoom, undo, export.
 */
@Component({
  selector: 'app-catalog-image-editor-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfImageEditorComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="ตามตัวเลือก">
        <app-sf-image-editor
          [src]="src"
          [toolbar]="toolbar()"
          [allowUndoRedo]="undo()"
          (exported)="onExported($event.base64)"
        />
        <div class="row">
          <button type="button" class="e-btn e-small e-outline" (click)="exportPng()">
            ส่งออก base64
          </button>
          <button type="button" class="e-btn e-small e-outline" (click)="rotate()">หมุน 90°</button>
          <button type="button" class="e-btn e-small e-outline" (click)="flip()">พลิกแนวนอน</button>
        </div>
        <p class="fine">{{ note() }}</p>
      </app-catalog-variant>
      <app-catalog-variant label="ปิดใช้">
        <app-sf-image-editor
          [src]="src"
          [toolbar]="lockedToolbar"
          [allowUndoRedo]="false"
          [disabled]="true"
          height="240px"
        />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    .row {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-2);
      margin-top: var(--space-2-5);
    }
    .fine {
      margin: var(--space-2) 0 0;
    }
  `,
})
export class ImageEditorCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext, {
    optional: true,
  }) as SfCatalogToggleSource | null;
  private readonly editor = viewChild(SfImageEditorComponent);
  protected readonly src = drawMockImage();
  protected readonly note = signal('ยังไม่ได้ส่งออก');
  protected readonly lockedToolbar = ['ZoomIn', 'ZoomOut'];
  protected readonly undo = computed(() => catalogOn(this.ctx, 'undo', true));
  protected readonly toolbar = computed(() => {
    const items: string[] = [];
    if (catalogOn(this.ctx, 'crop', true)) items.push('Crop');
    if (catalogOn(this.ctx, 'transform', true)) items.push('Transform');
    if (catalogOn(this.ctx, 'finetune', true)) items.push('Finetune');
    if (catalogOn(this.ctx, 'filters', true)) items.push('Filter');
    if (catalogOn(this.ctx, 'annotations', true)) items.push('Annotate');
    if (catalogOn(this.ctx, 'zoom', true)) items.push('ZoomIn', 'ZoomOut');
    if (this.undo()) items.push('Undo', 'Redo');
    items.push('Open', 'Reset');
    if (catalogOn(this.ctx, 'export', true)) items.push('Save');
    return items;
  });

  protected exportPng(): void {
    const dataUrl = this.editor()?.exportBase64() ?? null;
    this.onExported(dataUrl);
  }

  protected rotate(): void {
    this.editor()?.rotate(90);
  }

  protected flip(): void {
    this.editor()?.flip('Horizontal');
  }

  protected onExported(dataUrl: string | null): void {
    this.note.set(dataUrl ? `PNG ${dataUrl.length} อักขระ` : 'ยังส่งออกไม่ได้');
  }
}

function drawMockImage(): string {
  if (typeof document === 'undefined') return '';
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 360;
  const context = canvas.getContext('2d');
  if (!context) return '';
  context.fillStyle = '#3154cc';
  context.fillRect(0, 0, 640, 360);
  context.fillStyle = '#ffe14a';
  context.fillRect(48, 48, 220, 140);
  context.fillStyle = '#ffffff';
  context.font = '600 28px Sarabun, sans-serif';
  context.fillText('ตัวอย่างภาพ', 48, 250);
  return canvas.toDataURL('image/png');
}
