import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { BreadcrumbComponent } from '../../breadcrumb/breadcrumb';
import { ListFrameComponent } from '../list-frame';
import type { ListGlyphName } from '../list-glyph';
import { ListLeadComponent, type ListLeadTone } from '../list-lead';
import { ListRowComponent } from '../list-row';

export type ListFileKind = 'doc' | 'sheet' | 'slides' | 'text' | 'form' | 'folder';

export interface ListFile {
  id: string;
  name: string;
  kind: ListFileKind;
  /** Folders from the root down to the one that holds the file. */
  path: readonly string[];
}

const KIND_TONE: Readonly<Record<ListFileKind, ListLeadTone>> = {
  doc: 'primary',
  sheet: 'good',
  slides: 'amber',
  text: 'muted',
  form: 'violet',
  folder: 'cyan',
};

/** File directory rows: a file-type tile, the file name and the folder path as a breadcrumb. */
@Component({
  selector: 'app-list-files',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ListFrameComponent, ListRowComponent, ListLeadComponent, BreadcrumbComponent],
  template: `
    <app-list [label]="label()" [empty]="!items().length">
      @for (file of items(); track file.id; let i = $index) {
        <app-list-row [index]="i" [title]="file.name" [interactive]="true" (activated)="opened.emit(file)">
          <app-list-lead lead [glyph]="glyph(file.kind)" [tone]="tone(file.kind)" shape="square" />
          <app-breadcrumb class="lfi-path" [items]="crumbs(file)" />
        </app-list-row>
      }
    </app-list>
  `,
  styles: `
    .lfi-path { color: var(--muted); }
  `,
})
export class ListFilesComponent {
  readonly items = input.required<readonly ListFile[]>();
  readonly label = input('ไฟล์');
  readonly opened = output<ListFile>();

  protected glyph(kind: ListFileKind): ListGlyphName {
    return kind;
  }

  protected tone(kind: ListFileKind): ListLeadTone {
    return KIND_TONE[kind];
  }

  protected crumbs(file: ListFile): { label: string }[] {
    return file.path.map((label) => ({ label }));
  }
}
