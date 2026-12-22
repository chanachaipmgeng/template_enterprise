import { ChangeDetectionStrategy, Component, DestroyRef, computed, effect, inject, model, output, signal, untracked } from '@angular/core';
import { saveBlob } from '../../../../core/file-download';
import { localeSignal, t } from '../../../../core/i18n';
import { ShellNotice } from '../../../../core/shell-notice';
import { prefersReducedMotion } from '../../../motion/count-up';
import { SfDropdownComponent } from '../../../sf/sf-dropdown/sf-dropdown';
import { SfStepperComponent, type SfStepperStep } from '../../../sf/sf-stepper/sf-stepper';
import { SfTextboxComponent } from '../../../sf/sf-textbox/sf-textbox';
import { FormFieldComponent } from '../../form-field/form-field';
import { ListGlyphComponent } from '../../list/list-glyph';
import { ModalActionsComponent } from '../../modal/modal-actions';
import { ModalFormComponent } from '../../modal/modal-form';
import { ModalComponent } from '../../modal/modal';
import { designIssues, designSvg, svgFromDataUrl, type DesignField } from '../ai-dialog-model';
import { AiImageUploadComponent } from '../ai-image-upload';
import { AI_DESIGN_STYLES } from '../ai-dialog-samples';

export interface GeneratedDesign {
  name: string;
  style: string;
  prompt: string;
  imageName: string;
  /** SVG data URL of the picture. */
  url: string;
}

type DesignView = 'basic' | 'prompt' | 'working' | 'result';

const GENERATE_MS = 1600;

let nextDesignId = 1;

/**
 * The AI design generator in two steps: basic info (name and style), then the AI prompt (an optional reference image
 * and a description). Generate shows a progress state, then a picture drawn locally from the request, which can be
 * made again, saved as an SVG file or used (`generated`). Nothing is sent anywhere; a real page swaps the drawing for
 * its own service when it handles `generated`.
 */
@Component({
  selector: 'app-ai-design-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ModalComponent,
    ModalActionsComponent,
    ModalFormComponent,
    FormFieldComponent,
    SfStepperComponent,
    SfTextboxComponent,
    SfDropdownComponent,
    AiImageUploadComponent,
    ListGlyphComponent,
  ],
  template: `
    <app-modal #m [(open)]="open" [title]="copy().title" [subtitle]="copy().subtitle" size="md">
      @if (m.mounted()) {
        @if (view() === 'basic' || view() === 'prompt') {
          <app-sf-stepper
            class="dd-steps"
            [steps]="steps()"
            [activeStep]="view() === 'basic' ? 0 : 1"
            [linear]="true"
            [readOnly]="true"
          />
        }
        @switch (view()) {
          @case ('basic') {
            <app-modal-form [label]="copy().stepBasic">
              <app-form-field [label]="copy().name" [required]="true" [error]="shown().name" [controlId]="ids.name">
                <app-sf-textbox [value]="name()" [placeholder]="copy().namePlaceholder" [options]="{ htmlAttributes: { id: ids.name } }" (valueChange)="name.set($event)" />
              </app-form-field>
              <app-form-field [label]="copy().style" [required]="true" [error]="shown().style">
                <app-sf-dropdown [data]="styles()" [value]="style()" [placeholder]="copy().stylePlaceholder" (valueChange)="style.set($event)" />
              </app-form-field>
            </app-modal-form>
          }
          @case ('prompt') {
            <app-modal-form [label]="copy().stepPrompt">
              <app-form-field [label]="copy().upload" [hint]="copy().uploadHint">
                <app-ai-image-upload [(file)]="image" />
              </app-form-field>
              <app-form-field [label]="copy().prompt" [required]="true" [error]="shown().prompt" [controlId]="ids.prompt">
                <textarea
                  class="e-input dd-prompt"
                  rows="4"
                  [id]="ids.prompt"
                  [placeholder]="copy().promptPlaceholder"
                  [value]="prompt()"
                  (input)="prompt.set($any($event.target).value)"
                ></textarea>
              </app-form-field>
            </app-modal-form>
          }
          @case ('working') {
            <div class="dd-working ui-fade" role="status" aria-live="polite">
              <span class="dd-spin ui-spin" aria-hidden="true"><app-list-glyph name="refresh" /></span>
              <strong>{{ copy().working }}</strong>
              <span class="dd-working-sub">{{ copy().workingHint }}</span>
            </div>
          }
          @case ('result') {
            <div class="dd-result ui-stack">
              <img class="dd-picture ui-pop" [src]="result()" [alt]="resultAlt()" />
              <p class="dd-note">{{ copy().resultNote }}</p>
              <div class="dd-tools">
                <button type="button" class="e-btn ui-press" (click)="download()">
                  <app-list-glyph name="download" />{{ copy().download }}
                </button>
              </div>
            </div>
          }
        }
      }
      @if (m.mounted()) {
        <app-modal-actions
          footer
          [cancelLabel]="cancelLabel()"
          [submitLabel]="submitLabel()"
          [busy]="view() === 'working'"
          (cancelled)="onCancel(m)"
          (submitted)="onSubmit(m)"
        >
          @if (view() === 'basic' || view() === 'prompt') {
            {{ copy().required }}
          }
        </app-modal-actions>
      }
    </app-modal>
  `,
  styles: `
    .dd-steps { display: block; margin-bottom: var(--space-4); }
    .dd-prompt { width: 100%; min-height: 6rem; resize: vertical; font: inherit; }
    .dd-working { display: grid; justify-items: center; gap: var(--space-2); padding: var(--space-8) var(--space-4); text-align: center; }
    .dd-spin { display: inline-grid; place-items: center; width: 48px; height: 48px; border-radius: var(--radius-pill); color: var(--primary-bright); background: color-mix(in srgb, var(--primary-bright) 14%, transparent); }
    .dd-working-sub { color: var(--muted); font-size: var(--text-sm); }
    .dd-result { --ui-gap: var(--space-3); }
    .dd-picture { display: block; width: 100%; height: auto; border: 1px solid var(--border-glass); border-radius: var(--radius-lg); }
    .dd-note { margin: 0; color: var(--muted); font-size: var(--text-sm); }
    .dd-tools { display: flex; flex-wrap: wrap; gap: var(--space-2); }
    .dd-tools .e-btn { display: inline-flex; align-items: center; gap: var(--space-1-5); }
  `,
})
export class AiDesignDialogComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly notice = inject(ShellNotice);
  private timer: ReturnType<typeof setTimeout> | undefined;

  readonly open = model(false);
  /** The design the user chose to use. */
  readonly generated = output<GeneratedDesign>();

  protected readonly ids = { name: `dd-name-${nextDesignId}`, prompt: `dd-prompt-${nextDesignId++}` };

  protected readonly view = signal<DesignView>('basic');
  protected readonly name = signal('');
  protected readonly style = signal('');
  protected readonly prompt = signal('');
  protected readonly image = signal<File | null>(null);
  protected readonly attempted = signal(false);
  protected readonly result = signal('');
  private readonly variant = signal(0);

  protected readonly copy = computed(() => (localeSignal(), {
    title: t('aiDlgDesignTitle'),
    subtitle: t('aiDlgDesignSubtitle'),
    stepBasic: t('aiDlgStepBasic'),
    stepPrompt: t('aiDlgStepPrompt'),
    name: t('aiDlgName'),
    namePlaceholder: t('aiDlgNamePlaceholder'),
    style: t('aiDlgStyle'),
    stylePlaceholder: t('aiDlgStylePlaceholder'),
    upload: t('aiDlgUploadLabel'),
    uploadHint: t('aiDlgUploadOptional'),
    prompt: t('aiDlgPrompt'),
    promptPlaceholder: t('aiDlgPromptPlaceholder'),
    next: t('aiDlgNext'),
    back: t('aiDlgBack'),
    cancel: t('modalCancel'),
    generate: t('aiDlgGenerate'),
    regenerate: t('aiDlgRegenerate'),
    use: t('aiDlgUseDesign'),
    working: t('aiDlgWorking'),
    workingHint: t('aiDlgWorkingHint'),
    resultNote: t('aiDlgResultNote'),
    resultAlt: t('aiDlgResultAlt'),
    download: t('aiDlgDownload'),
    required: t('aiDlgRequiredNote'),
    fieldRequired: t('modalFieldRequired'),
  }));
  protected readonly styles = computed(() => (localeSignal(), AI_DESIGN_STYLES.map((s) => ({ id: s.id, text: t(s.key) }))));
  protected readonly steps = computed<SfStepperStep[]>(() => [
    { label: this.copy().stepBasic, text: '1' },
    { label: this.copy().stepPrompt, text: '2' },
  ]);

  protected readonly cancelLabel = computed(() => {
    const view = this.view();
    return view === 'basic' ? this.copy().cancel : view === 'prompt' ? this.copy().back : this.copy().regenerate;
  });
  protected readonly submitLabel = computed(() => {
    const view = this.view();
    return view === 'basic' ? this.copy().next : view === 'result' ? this.copy().use : this.copy().generate;
  });
  protected readonly resultAlt = computed(() => this.copy().resultAlt.replace('{name}', this.name().trim()));

  private readonly errors = computed(() => {
    const draft = { name: this.name(), style: this.style(), prompt: this.prompt() };
    const message = this.copy().fieldRequired;
    const field = (step: number, key: DesignField) => (designIssues(step, draft).includes(key) ? message : '');
    return { name: field(0, 'name'), style: field(0, 'style'), prompt: field(1, 'prompt') };
  });
  protected readonly shown = computed(() => (this.attempted() ? this.errors() : { name: '', style: '', prompt: '' }));

  constructor() {
    this.destroyRef.onDestroy(() => clearTimeout(this.timer));
    effect(() => {
      if (this.open()) {
        untracked(() => this.reset());
      } else {
        untracked(() => clearTimeout(this.timer));
      }
    });
  }

  protected onCancel(frame: ModalComponent): void {
    const view = this.view();
    if (view === 'basic') {
      frame.close();
    } else if (view === 'prompt') {
      this.attempted.set(false);
      this.view.set('basic');
    } else if (view === 'result') {
      this.variant.update((n) => n + 1);
      this.run();
    }
  }

  protected onSubmit(frame: ModalComponent): void {
    const view = this.view();
    if (view === 'result') {
      this.generated.emit({
        name: this.name().trim(),
        style: this.style(),
        prompt: this.prompt().trim(),
        imageName: this.image()?.name ?? '',
        url: this.result(),
      });
      frame.close();
      return;
    }
    this.attempted.set(true);
    const step = view === 'basic' ? 0 : 1;
    if (designIssues(step, { name: this.name(), style: this.style(), prompt: this.prompt() }).length) {
      frame.reject();
      return;
    }
    if (view === 'basic') {
      this.attempted.set(false);
      this.view.set('prompt');
    } else {
      this.run();
    }
  }

  protected download(): void {
    const svg = svgFromDataUrl(this.result());
    if (!svg) {
      this.notice.error(t('downloadFail'));
      return;
    }
    const file = (this.name().trim() || 'design').replace(/[\\/:*?"<>|\s]+/g, '-');
    saveBlob(new Blob([svg], { type: 'image/svg+xml' }), `${file}.svg`);
    this.notice.success(t('downloadDone'));
  }

  private run(): void {
    this.view.set('working');
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.result.set(
        designSvg(
          { name: this.name(), style: this.style(), prompt: this.prompt(), imageName: this.image()?.name ?? '' },
          this.variant(),
        ),
      );
      this.view.set('result');
    }, prefersReducedMotion() ? 0 : GENERATE_MS);
  }

  private reset(): void {
    this.view.set('basic');
    this.name.set('');
    this.style.set('');
    this.prompt.set('');
    this.image.set(null);
    this.attempted.set(false);
    this.result.set('');
    this.variant.set(0);
  }
}
