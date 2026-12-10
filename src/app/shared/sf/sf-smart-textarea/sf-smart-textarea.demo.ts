import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { SfAiMockService } from '../sf-ai-mock/sf-ai-mock';
import { SfSmartTextAreaComponent, type SfSmartTextAreaOptions } from './sf-smart-textarea';

@Component({
  selector: 'app-sf-smart-textarea-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfSmartTextAreaComponent],
  template: `
    <div class="area-demo">
      <p class="area-demo__note">
        พิมพ์ <strong>สรุปรายงาน</strong> แล้วหยุดครู่หนึ่ง ข้อเสนอมาจาก
        <code>SfAiMockService.smartSuggestHandler</code> กด Tab เพื่อรับข้อความ
      </p>
      <app-sf-smart-textarea
        [userRole]="role"
        [userPhrases]="phrases"
        [aiSuggestionHandler]="handler"
        placeholder="บันทึก"
        [rows]="5"
        [options]="options()"
      />
    </div>
  `,
  styles: `
    .area-demo { display: flex; flex-direction: column; gap: 10px; max-width: 640px; }
    .area-demo__note { margin: 0; color: var(--muted); font-size: 13px; }
  `,
})
export class SfSmartTextAreaDemo {
  private readonly ai = inject(SfAiMockService);
  private readonly ctx = inject(CatalogDemoContext);

  protected readonly role = 'เจ้าหน้าที่สรุปรายงานภายใน';
  protected readonly phrases = ['ตามรายการที่บันทึกไว้', 'ประจำสัปดาห์ฉบับนี้'];
  protected readonly handler = this.ai.smartSuggestHandler;
  protected readonly options = computed(() => this.ctx.options() as SfSmartTextAreaOptions);
}
