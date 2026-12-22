import { afterNextRender, ChangeDetectionStrategy, Component, effect, input, output, signal, viewChild } from '@angular/core';
import { SpeechToTextComponent, SpeechToTextModule } from '@syncfusion/ej2-angular-inputs';
import type { SpeechToTextModel } from '@syncfusion/ej2-inputs';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { sfPassThrough, sfPickOption } from '../sf-options';

export interface SfSpeechTranscript {
  text: string;
  interim: boolean;
}

export interface SfSpeechToTextOptions extends Partial<SpeechToTextModel> {
  motion?: MotionInput;
}

const BOUND = [
  'lang',
  'allowInterimResults',
  'transcript',
  'disabled',
  'cssClass',
  'showTooltip',
  'buttonSettings',
  'tooltipSettings',
  'motion',
] as const;

@Component({
  selector: 'app-sf-speech-to-text',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SpeechToTextModule, MotionWrapperComponent],
  template: `
    <app-motion-wrapper [config]="motion()" variant="fade-up">
      @if (unsupported()) {
        <div class="sf-speech-fallback">
          <ng-content />
        </div>
      } @else {
        <button
          ejs-speechtotext
          #box
          type="button"
          [lang]="pick('lang', lang())"
          [allowInterimResults]="pick('allowInterimResults', interim())"
          [transcript]="pick('transcript', transcript())"
          [disabled]="pick('disabled', disabled())"
          [cssClass]="pick('cssClass', cssClass())"
          [showTooltip]="pick('showTooltip', showTooltip())"
          (onStart)="onStart()"
          (onStop)="onStop()"
          (onError)="onError($event)"
          (transcriptChanged)="onTranscript($event)"
        >{{ transcript() || 'พูดเพื่อพิมพ์' }}</button>
      }
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: inline-block; }
    .sf-speech-fallback { font-size: var(--text-sm); }
  `,
})
export class SfSpeechToTextComponent {
  readonly lang = input('th-TH');
  readonly interim = input(false);
  readonly transcript = input('');
  readonly disabled = input(false);
  readonly cssClass = input('');
  readonly showTooltip = input(true);
  readonly motion = input<MotionInput>('none');
  readonly options = input<SfSpeechToTextOptions>({});
  readonly listening = signal(false);
  readonly unsupported = signal(false);
  readonly listeningChange = output<boolean>();
  readonly transcriptChange = output<SfSpeechTranscript>();
  readonly error = output<string>();

  private readonly box = viewChild(SpeechToTextComponent);

  constructor() {
    afterNextRender(() => {
      const host = window as Window & { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown };
      if (!host.SpeechRecognition && !host.webkitSpeechRecognition) {
        this.markUnsupported();
      }
    });
    effect(() => {
      if (this.unsupported()) return;
      sfPassThrough(this.box(), this.options(), BOUND);
    });
  }

  protected pick<K extends keyof SpeechToTextModel>(key: K, fallback: SpeechToTextModel[K]): SpeechToTextModel[K] {
    return sfPickOption(this.options(), key, fallback);
  }

  protected onStart(): void {
    this.listening.set(true);
    this.listeningChange.emit(true);
  }

  protected onStop(): void {
    this.listening.set(false);
    this.listeningChange.emit(false);
  }

  protected onTranscript(event: { transcript?: string; isInterimResult?: boolean }): void {
    this.transcriptChange.emit({
      text: event.transcript ?? '',
      interim: Boolean(event.isInterimResult),
    });
  }

  protected onError(event: { error?: string }): void {
    const code = event.error ?? '';
    this.error.emit(code);
    if (code === 'unsupported-browser') this.markUnsupported();
  }

  private markUnsupported(): void {
    this.unsupported.set(true);
    this.listening.set(false);
    this.listeningChange.emit(false);
  }
}
