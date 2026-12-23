import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { type ClickEventArgs } from '@syncfusion/ej2-navigations';
import { FileSizePipe } from '../../../shared/ui/file-size';
import { SectionCardComponent } from '../../../shared/ui/section-card/section-card';
import { SfFileEntry, SfFileManagerComponent } from '../../../shared/sf/sf-file-manager/sf-file-manager';
import { SfImageEditorComponent } from '../../../shared/sf/sf-image-editor/sf-image-editor';
import { SfToolbarComponent, SfToolbarItem } from '../../../shared/sf/sf-toolbar/sf-toolbar';
import { PORTRAIT, SHOWCASE_PEOPLE } from '../fixtures';

const EDITED = new Date(2026, 11, 11, 9, 40);

const FILES: SfFileEntry[] = [
  { id: 'root', name: 'คำขอ R-204', isFile: false, hasChild: true, size: 0, type: '', dateCreated: EDITED, dateModified: EDITED },
  { id: 'photos', name: 'รูปประกอบ', parentId: 'root', isFile: false, hasChild: true, size: 0, type: '', dateCreated: EDITED, dateModified: EDITED },
  {
    id: 'cover',
    name: 'หน้าปก-ขอบเขต.png',
    parentId: 'photos',
    isFile: true,
    size: 184320,
    type: '.png',
    imageUrl: PORTRAIT,
    dateCreated: EDITED,
    dateModified: EDITED,
  },
  {
    id: 'diagram',
    name: 'ผังส่งต่อ.png',
    parentId: 'photos',
    isFile: true,
    size: 96240,
    type: '.png',
    dateCreated: EDITED,
    dateModified: EDITED,
  },
  { id: 'docs', name: 'เอกสาร', parentId: 'root', isFile: false, hasChild: true, size: 0, type: '', dateCreated: EDITED, dateModified: EDITED },
  { id: 'scope', name: 'ขอบเขต-ร่าง.pdf', parentId: 'docs', isFile: true, size: 48120, type: '.pdf', dateCreated: EDITED, dateModified: EDITED },
  { id: 'minutes', name: 'บันทึกประชุม.txt', parentId: 'docs', isFile: true, size: 2480, type: '.txt', dateCreated: EDITED, dateModified: EDITED },
];

interface Shot {
  id: string;
  name: string;
  src: string;
}

@Component({
  selector: 'app-showcase-files-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SectionCardComponent, SfToolbarComponent, SfFileManagerComponent, SfImageEditorComponent, FileSizePipe],
  template: `
    <app-section-card
      title="ไฟล์แนบคำขอ R-204"
      [subtitle]="owner.name + ' · ' + owner.team"
      badge="เปิดอยู่"
      badgeTone="info"
    >
      <div class="stack">
        <app-sf-toolbar [items]="toolbarItems" overflowMode="Scrollable" (clicked)="onToolbar($event)" />
        <p class="fine">
          กำลังเปิด {{ shot().name }} · {{ shotSize() | fileSize }} · {{ shotReviewed() ? 'ตรวจแล้ว' : 'ยังไม่ตรวจ' }}
          แถบด้านบนเปิดรูปจำลองในตัวแก้ไข ไฟล์ชุดนี้อยู่บนเครื่อง
        </p>
        <div class="files-split">
          <app-sf-file-manager [files]="files" view="Details" height="440px" [upload]="false" />
          <app-sf-image-editor [src]="shot().src" [toolbar]="imageTools" height="440px" />
        </div>
      </div>
    </app-section-card>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .stack { display: grid; gap: var(--space-3); }
    .files-split {
      display: grid;
      grid-template-columns: minmax(0, 1.15fr) minmax(280px, 0.85fr);
      gap: var(--space-3);
      align-items: start;
    }
    @media (max-width: 900px) {
      .files-split { grid-template-columns: 1fr; }
    }
  `,
})
export class ShowcaseFilesScreen {
  protected readonly owner = SHOWCASE_PEOPLE[0];
  protected readonly files = FILES;
  protected readonly toolbarItems: SfToolbarItem[] = [
    { id: 'cover', text: 'เปิดหน้าปก', prefixIcon: 'e-icons e-image', tooltipText: 'เปิดรูปหน้าปกในตัวแก้ไข' },
    { id: 'diagram', text: 'เปิดผัง', prefixIcon: 'e-icons e-export', tooltipText: 'เปิดผังส่งต่อในตัวแก้ไข' },
    { id: 'sep', type: 'Separator' },
    { id: 'reviewed', text: 'ตรวจแล้ว', prefixIcon: 'e-icons e-check', tooltipText: 'ทำเครื่องหมายรูปที่เปิดอยู่' },
  ];
  protected readonly imageTools = ['Crop', 'Transform', 'Annotate', 'ZoomIn', 'ZoomOut', 'Undo', 'Redo', 'Reset'];
  protected readonly shots: readonly Shot[] = [
    { id: 'cover', name: 'หน้าปก-ขอบเขต.png', src: mockShot('หน้าปกคำขอ R-204', '#0f766e') },
    { id: 'diagram', name: 'ผังส่งต่อ.png', src: mockShot('ผังส่งต่อ', '#3154cc') },
  ];
  protected readonly shotId = signal(this.shots[0].id);
  protected readonly reviewedIds = signal<ReadonlySet<string>>(new Set());
  protected readonly shot = computed(() => this.shots.find((item) => item.id === this.shotId()) ?? this.shots[0]);
  protected readonly shotReviewed = computed(() => this.reviewedIds().has(this.shotId()));
  protected readonly shotSize = computed(() => this.files.find((file) => file.id === this.shotId())?.size ?? 0);

  protected onToolbar(args: ClickEventArgs): void {
    const id = args.item?.id;
    if (!id || id === 'sep') return;
    if (id === 'reviewed') {
      const current = this.shotId();
      this.reviewedIds.update((ids) => new Set(ids).add(current));
      return;
    }
    if (this.shots.some((item) => item.id === id)) this.shotId.set(id);
  }
}

function mockShot(title: string, fill: string): string {
  const fallback = labeledSvg(title, fill);
  if (typeof document === 'undefined') return fallback;
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 360;
  const context = canvas.getContext('2d');
  if (!context) return fallback;
  context.fillStyle = fill;
  context.fillRect(0, 0, 640, 360);
  context.fillStyle = '#ffe14a';
  context.fillRect(36, 36, 180, 92);
  context.fillStyle = '#ffffff';
  context.font = '600 32px Montserrat, Sarabun, Leelawadee UI, Tahoma, sans-serif';
  context.fillText(title, 36, 200);
  context.font = '400 18px Montserrat, Sarabun, Leelawadee UI, Tahoma, sans-serif';
  context.fillText('คำขอ R-204 · รูปประกอบ', 36, 240);
  try {
    return canvas.toDataURL('image/png');
  } catch {
    return fallback;
  }
}

function labeledSvg(title: string, fill: string): string {
  return `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><rect width="640" height="360" fill="${fill}"/><text x="36" y="190" fill="#ffffff" font-size="32" font-family="sans-serif">${title}</text></svg>`,
  )}`;
}
