import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, inject, input, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Observable, Subscription } from 'rxjs';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { SfAiMockService, type SfAiStreamChunk } from '../sf-ai-mock/sf-ai-mock';

/**
 * `@syncfusion/ej2-angular-interactive-chat` 32.2.9 exports AIAssistView and ChatUI only.
 * There is no Inline AI Assist component on this line. This placeholder anchors a prompt
 * popup to a target element and streams replies through `SfAiMockService`.
 */
export const SF_INLINE_AI_ASSIST_GAP =
  'interactive-chat 32.2.9 has AIAssistView and ChatUI, but no Inline AI Assist component. SfInlineAiAssistComponent is a local placeholder that anchors a prompt popup and streams through SfAiMockService.';

export interface SfInlineAiCommand {
  id: string;
  label: string;
  /** Text sent to the stream. Defaults to `label`. */
  prompt?: string;
}

export interface SfInlineAiResponseItem {
  id: string;
  prompt: string;
  text: string;
}

export interface SfInlineAiAssistOptions {
  cssClass?: string;
}

export type SfInlineAiStream = (prompt: string) => Observable<SfAiStreamChunk>;

const DEFAULT_COMMANDS: readonly SfInlineAiCommand[] = [
  { id: 'summarize', label: 'สรุป', prompt: 'สรุปข้อความนี้' },
  { id: 'rewrite', label: 'ปรับสำนวน', prompt: 'ปรับสำนวนให้กระชับ' },
  { id: 'formal', label: 'ภาษาทางการ', prompt: 'เขียนใหม่เป็นภาษาทางการ' },
];

@Component({
  selector: 'app-sf-inline-ai-assist',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MotionWrapperComponent],
  template: `
    <app-motion-wrapper [config]="motion()" variant="none">
      <div class="sf-inline-ai" [class]="options().cssClass ?? ''">
        <div class="sf-inline-ai__target">
          <ng-content />
        </div>
        <button type="button" class="e-btn e-small e-outline" (click)="toggle()">
          {{ open() ? 'ปิดตัวช่วย' : 'ช่วยด้วย AI' }}
        </button>
        <p class="sf-inline-ai__gap">ตัวห่อจำลอง — Interactive Chat 32.2.9 ยังไม่มี Inline AI Assist</p>
        @if (open()) {
          <div class="sf-inline-ai__popup" role="dialog" aria-label="ตัวช่วย AI" [style.top.px]="popupTop()" [style.left.px]="popupLeft()">
            <div class="sf-inline-ai__commands">
              @for (command of commands(); track command.id) {
                <button type="button" class="e-btn e-small" [disabled]="pending()" (click)="run(command.prompt ?? command.label)">
                  {{ command.label }}
                </button>
              }
            </div>
            <label class="sf-inline-ai__prompt">
              <span class="sf-visually-hidden">คำสั่ง</span>
              <input
                [value]="draft()"
                [placeholder]="placeholder()"
                (input)="onDraft($event)"
                (keydown.enter)="run(draft())"
              />
              <button type="button" class="e-btn e-small e-primary" [disabled]="pending()" (click)="run(draft())">ส่ง</button>
            </label>
            <ul class="sf-inline-ai__responses">
              @for (item of items(); track item.id) {
                <li>
                  <strong>{{ item.prompt }}</strong>
                  <p>{{ item.text }}</p>
                </li>
              }
            </ul>
          </div>
        }
      </div>
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: block; }
    .sf-inline-ai { display: flex; flex-direction: column; align-items: flex-start; gap: var(--space-2); }
    .sf-inline-ai__gap { margin: 0; font-size: var(--text-sm); color: var(--muted); }
    .sf-inline-ai__popup {
      position: fixed; z-index: 20; width: min(360px, calc(100vw - 16px));
      display: flex; flex-direction: column; gap: var(--space-2); padding: var(--space-3);
      border-radius: var(--radius-sm); border: 1px solid var(--border-glass);
      background: var(--surface); box-shadow: var(--shadow-card); color: var(--ink);
    }
    .sf-inline-ai__commands { display: flex; flex-wrap: wrap; gap: var(--space-1-5); }
    .sf-inline-ai__prompt { display: flex; gap: var(--space-1-5); }
    .sf-inline-ai__prompt input {
      flex: 1; min-width: 0; font: inherit; color: var(--ink); background: var(--paper);
      border: 1px solid var(--border-glass); border-radius: var(--radius-sm); padding: var(--space-1-5) var(--space-2);
    }
    .sf-inline-ai__responses { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: var(--space-2); max-height: 180px; overflow: auto; }
    .sf-inline-ai__responses p { margin: var(--space-0-5) 0 0; font-size: var(--text-sm); }
    .sf-visually-hidden {
      position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden;
      clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0;
    }
  `,
})
export class SfInlineAiAssistComponent {
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly mock = inject(SfAiMockService);
  private readonly destroyRef = inject(DestroyRef);
  private streamSub: Subscription | null = null;
  private responseSeq = 0;

  /** CSS selector for the element the popup anchors under. Empty uses this component. */
  readonly target = input('');
  readonly commands = input<readonly SfInlineAiCommand[]>(DEFAULT_COMMANDS);
  readonly placeholder = input('สั่งงานหรือพิมพ์คำถาม');
  /** Replaces the mock stream when a caller supplies one. */
  readonly assist = input<SfInlineAiStream | null>(null);
  readonly options = input<SfInlineAiAssistOptions>({});
  readonly motion = input<MotionInput>('none');

  readonly responseChange = output<SfInlineAiResponseItem>();

  protected readonly open = signal(false);
  protected readonly draft = signal('');
  protected readonly pending = signal(false);
  protected readonly items = signal<SfInlineAiResponseItem[]>([]);
  protected readonly popupTop = signal(0);
  protected readonly popupLeft = signal(0);

  constructor() {
    this.destroyRef.onDestroy(() => this.streamSub?.unsubscribe());
  }

  protected toggle(): void {
    const next = !this.open();
    this.open.set(next);
    if (next) this.place();
  }

  protected onDraft(event: Event): void {
    this.draft.set((event.target as HTMLInputElement).value);
  }

  protected run(prompt: string): void {
    const text = prompt.trim();
    if (!text || this.pending()) return;
    this.streamSub?.unsubscribe();
    const id = `inline-${++this.responseSeq}`;
    this.items.update((list) => [...list, { id, prompt: text, text: '' }]);
    this.draft.set('');
    this.pending.set(true);
    const source = this.assist();
    this.streamSub = (source ? source(text) : this.mock.stream(text))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((chunk) => {
        this.items.update((list) => list.map((entry) => (entry.id === id ? { ...entry, text: chunk.text } : entry)));
        if (chunk.final) {
          this.pending.set(false);
          this.responseChange.emit({ id, prompt: text, text: chunk.text });
        }
      });
  }

  private place(): void {
    const selector = this.target().trim();
    const found = selector ? document.querySelector(selector) : null;
    const anchor = found instanceof HTMLElement ? found : this.host.nativeElement;
    const box = anchor.getBoundingClientRect();
    const width = 360;
    const left = Math.max(8, Math.min(box.left, window.innerWidth - width - 8));
    this.popupTop.set(Math.round(box.bottom + 8));
    this.popupLeft.set(Math.round(left));
  }
}
