import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import type { SelectEventArgs } from '@syncfusion/ej2-angular-dropdowns';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { sfCatalogOptions } from '../sf-demo';
import { SfMentionComponent, type SfMentionOptions } from './sf-mention';

const PEOPLE = [
  { id: 'mala', text: 'มาลา ศรีสุข' },
  { id: 'kan', text: 'กันต์ ใจดี' },
  { id: 'orn', text: 'อร ทิพย์' },
  { id: 'win', text: 'วิน ตั้งตรง' },
  { id: 'niran', text: 'นิรันดร์ พงษ์' },
];

@Component({
  selector: 'app-sf-mention-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfMentionComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="ปกติ">
        <div class="field">
          <app-sf-mention
            [data]="people"
            [fields]="fields"
            mentionChar="@"
            [highlight]="true"
            [itemTemplate]="itemTemplate"
            [options]="options()"
            (select)="onSelect($event)"
          >
            <textarea rows="4" placeholder="พิมพ์ @ แล้วเลือกชื่อ"></textarea>
          </app-sf-mention>
        </div>
        <p class="fine">เลือกล่าสุด: {{ picked() || 'ยังไม่เลือก' }}</p>
      </app-catalog-variant>
      <app-catalog-variant label="แฮช · แสดงเครื่องหมาย">
        <div class="field">
          <app-sf-mention
            [data]="people"
            [fields]="fields"
            mentionChar="#"
            [showMentionChar]="true"
            [highlight]="true"
          >
            <textarea rows="4" placeholder="พิมพ์ # แล้วเลือกชื่อ"></textarea>
          </app-sf-mention>
        </div>
      </app-catalog-variant>
      <app-catalog-variant label="อนุญาตช่องว่าง">
        <div class="field">
          <app-sf-mention [data]="people" [fields]="fields" mentionChar="@" [allowSpaces]="true" [showMentionChar]="true">
            <textarea rows="4" placeholder="พิมพ์ @ แล้วเว้นวรรคในชื่อ"></textarea>
          </app-sf-mention>
        </div>
      </app-catalog-variant>
      <app-catalog-variant label="ปิดใช้">
        <div class="field">
          <app-sf-mention [data]="people" [fields]="fields" mentionChar="@">
            <textarea rows="4" [disabled]="true">เรียน @มาลา ศรีสุข ช่วยตรวจร่าง</textarea>
          </app-sf-mention>
        </div>
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    .field { max-width: 420px; }
    textarea {
      width: 100%;
      min-height: 96px;
      box-sizing: border-box;
      resize: vertical;
    }
    .fine { margin: var(--space-2) 0 0; color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class SfMentionCatalogDemo {
  protected readonly people = PEOPLE;
  protected readonly fields = { text: 'text', value: 'id' };
  protected readonly itemTemplate = '<span>${text}</span><span style="float:right;opacity:.55">${id}</span>';
  protected readonly picked = signal('');
  protected readonly options = sfCatalogOptions<SfMentionOptions>();

  protected onSelect(event: SelectEventArgs): void {
    this.picked.set(event.itemData?.text ?? '');
  }
}
