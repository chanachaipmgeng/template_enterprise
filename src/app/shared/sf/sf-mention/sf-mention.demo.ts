import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import type { SelectEventArgs } from '@syncfusion/ej2-angular-dropdowns';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { SfMentionComponent, type SfMentionOptions } from './sf-mention';

const PEOPLE = [
  { id: 'mala', text: 'มาลา' },
  { id: 'kan', text: 'กันต์' },
  { id: 'orn', text: 'อร' },
  { id: 'win', text: 'วิน' },
  { id: 'niran', text: 'นิรันดร์' },
];

@Component({
  selector: 'app-sf-mention-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfMentionComponent],
  template: `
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
  `,
  styles: `
    .field { max-width: 420px; }
    textarea {
      width: 100%;
      min-height: 96px;
      box-sizing: border-box;
      resize: vertical;
    }
    .fine { margin: 8px 0 0; }
  `,
})
export class SfMentionCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly people = PEOPLE;
  protected readonly fields = { text: 'text', value: 'id' };
  protected readonly itemTemplate = '<span>${text}</span><span style="float:right;opacity:.55">${id}</span>';
  protected readonly picked = signal('');
  protected readonly options = computed(() => this.ctx.options() as SfMentionOptions);

  protected onSelect(event: SelectEventArgs): void {
    this.picked.set(event.itemData?.text ?? '');
  }
}
