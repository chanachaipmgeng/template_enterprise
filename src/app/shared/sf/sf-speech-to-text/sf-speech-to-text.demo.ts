import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { sfCatalogOptions } from '../sf-demo';
import { SfSpeechToTextComponent, SfSpeechToTextOptions } from './sf-speech-to-text';

@Component({
  selector: 'app-sf-speech-to-text-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfSpeechToTextComponent, CatalogVariants, CatalogVariant],
  template: `
    <app-catalog-variants layout="row">
      <app-catalog-variant label="หลัก">
        <app-sf-speech-to-text
          lang="th-TH"
          [interim]="true"
          [options]="options()"
          (listeningChange)="listening.set($event)"
          (transcriptChange)="onTranscript($event.text, $event.interim)"
          (error)="fault.set($event)"
        >
          เบราว์เซอร์นี้ไม่รองรับการแปลงเสียงเป็นข้อความ
        </app-sf-speech-to-text>
        <p class="fine">
          กำลังฟัง: {{ listening() ? 'ใช่' : 'ไม่' }}
          @if (fault()) {
            · {{ fault() }}
          }
        </p>
        <p class="fine">ถอดความ: {{ text() || '—' }}{{ interim() ? ' …' : '' }}</p>
      </app-catalog-variant>
      <app-catalog-variant label="เล็ก">
        <app-sf-speech-to-text cssClass="e-small" [showTooltip]="false">
          ไม่รองรับ · ปุ่มเล็ก
        </app-sf-speech-to-text>
      </app-catalog-variant>
      <app-catalog-variant label="เน้นสี">
        <app-sf-speech-to-text cssClass="e-primary" lang="en-US" [interim]="false">
          ไม่รองรับ · ปุ่มเน้นสี
        </app-sf-speech-to-text>
      </app-catalog-variant>
      <app-catalog-variant label="ปิดใช้">
        <app-sf-speech-to-text [disabled]="true">
          ไม่รองรับ · ปิดใช้
        </app-sf-speech-to-text>
      </app-catalog-variant>
    </app-catalog-variants>
  `,
  styles: `
    .fine { margin: var(--space-2) 0 0; color: var(--muted); font-size: var(--text-sm); }
  `,
})
export class SfSpeechToTextDemo {
  protected readonly options = sfCatalogOptions<SfSpeechToTextOptions>();
  protected readonly listening = signal(false);
  protected readonly text = signal('');
  protected readonly interim = signal(false);
  protected readonly fault = signal('');

  protected onTranscript(text: string, interim: boolean): void {
    this.text.set(text);
    this.interim.set(interim);
  }
}
