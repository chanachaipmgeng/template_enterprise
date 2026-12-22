import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';
import { MotionWrapperComponent } from '../../motion/motion-wrapper';

export type EcosystemNodeTone = 'primary' | 'coral' | 'violet' | 'cyan' | 'emerald' | 'amber';

export interface EcosystemHubNode {
  id: string;
  label: string;
  sublabel: string;
  tone: EcosystemNodeTone;
  side: 'left' | 'right';
}

export const DEFAULT_ECOSYSTEM_NODES: readonly EcosystemHubNode[] = [
  { id: 'inbox', label: 'กล่องงาน', sublabel: 'รับรายการเข้า', tone: 'primary', side: 'left' },
  { id: 'files', label: 'เอกสาร', sublabel: 'ไฟล์และแบบฟอร์ม', tone: 'coral', side: 'left' },
  { id: 'people', label: 'ทีม', sublabel: 'สิทธิ์และบทบาท', tone: 'violet', side: 'right' },
  { id: 'report', label: 'รายงาน', sublabel: 'สรุปสถานะ', tone: 'cyan', side: 'right' },
];

@Component({
  selector: 'app-ecosystem-hub',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MotionWrapperComponent],
  template: `
    <app-motion-wrapper variant="scale-glass" [refreshKey]="mode()">
    <section class="eco" [class.is-showcase]="mode() === 'showcase'">
      @if (mode() === 'showcase' && showHeader()) {
        <header>
          <h2>{{ text().headline }} <span>{{ text().accent }}</span></h2>
          <p class="fine">{{ text().subtitle }}</p>
        </header>
      }
      <div class="eco__stage">
        <svg viewBox="0 0 640 220" aria-hidden="true">
          <ellipse cx="320" cy="110" rx="250" ry="78" fill="none" stroke="color-mix(in srgb, var(--ai-accent) 35%, transparent)" />
          <path id="ecoL0" d="M 90 48 C 190 48, 230 100, 292 108" fill="none" stroke="var(--primary-bright)" stroke-dasharray="3 5" />
          <path id="ecoL1" d="M 90 172 C 190 172, 230 122, 292 114" fill="none" stroke="var(--rose)" stroke-dasharray="3 5" />
          <path id="ecoR0" d="M 550 48 C 450 48, 410 100, 348 108" fill="none" stroke="var(--cyan)" stroke-dasharray="3 5" />
          <path id="ecoR1" d="M 550 172 C 450 172, 410 122, 348 114" fill="none" stroke="var(--violet)" stroke-dasharray="3 5" />
          <circle r="3" fill="var(--primary-bright)">
            <animateMotion dur="3.2s" repeatCount="indefinite"><mpath href="#ecoL0" /></animateMotion>
          </circle>
          <circle r="3" fill="var(--rose)">
            <animateMotion dur="3.4s" repeatCount="indefinite"><mpath href="#ecoL1" /></animateMotion>
          </circle>
          <circle r="3" fill="var(--cyan)">
            <animateMotion dur="3.1s" repeatCount="indefinite"><mpath href="#ecoR0" /></animateMotion>
          </circle>
          <circle r="3" fill="var(--violet)">
            <animateMotion dur="3.6s" repeatCount="indefinite"><mpath href="#ecoR1" /></animateMotion>
          </circle>
        </svg>
        <div class="eco__nodes eco__nodes--left">
          @for (node of leftNodes(); track node.id) {
            <button type="button" class="eco__node" [attr.data-tone]="node.tone" (click)="onSelect(node.id)">
              <strong>{{ node.label }}</strong>
              <span>{{ node.sublabel }}</span>
            </button>
          }
        </div>
        <div class="eco__core cosmic-border-beam">
          <span>{{ text().center }}</span>
          <strong>{{ centerBrand() }}</strong>
        </div>
        <div class="eco__nodes eco__nodes--right">
          @for (node of rightNodes(); track node.id) {
            <button type="button" class="eco__node" [attr.data-tone]="node.tone" (click)="onSelect(node.id)">
              <strong>{{ node.label }}</strong>
              <span>{{ node.sublabel }}</span>
            </button>
          }
        </div>
      </div>
    </section>
    </app-motion-wrapper>
  `,
  styles: `
    .eco { position: relative; }
    h2 { margin: 0 0 var(--space-1-5); font-size: var(--text-xl); }
    h2 span { color: var(--violet); }
    .eco__stage { position: relative; min-height: 240px; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: var(--space-2); }
    svg { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
    .eco__nodes { display: flex; flex-direction: column; gap: var(--space-3); z-index: 1; }
    .eco__node {
      text-align: left;
      border: 1px solid var(--border-glass);
      background: var(--surface-glass);
      color: var(--ink);
      border-radius: var(--radius-tile);
      padding: var(--space-2-5) var(--space-3);
      font: inherit;
      cursor: default;
    }
    .eco__node strong { display: block; }
    .eco__node span { color: var(--muted); font-size: var(--text-sm); }
    .eco__core {
      z-index: 1;
      width: 132px;
      height: 132px;
      border-radius: var(--radius-pill);
      display: grid;
      place-content: center;
      text-align: center;
      background: radial-gradient(
        circle at 30% 20%,
        color-mix(in srgb, var(--primary-bright) 35%, transparent),
        color-mix(in srgb, var(--surface) 92%, var(--scrim))
      );
      border: 1px solid var(--border-glow);
      box-shadow: 0 0 28px color-mix(in srgb, var(--ai-accent) 28%, transparent);
    }
    .eco__core span { font-size: var(--text-xs); color: var(--muted); }
    @media (max-width: 640px) {
      .eco__stage { grid-template-columns: 1fr; }
      svg { display: none; }
      .eco__core { margin: 0 auto; }
    }
    @media (prefers-reduced-motion: reduce) {
      svg { display: none; }
    }
  `,
})
export class EcosystemHubComponent {
  readonly mode = input<'showcase' | 'live'>('showcase');
  readonly headline = input('');
  readonly accentWord = input('');
  readonly subtitle = input('');
  readonly centerLabel = input('');
  readonly centerBrand = input('Enterprise');
  readonly showHeader = input(true);
  readonly nodes = input<readonly EcosystemHubNode[]>(DEFAULT_ECOSYSTEM_NODES);
  readonly nodeSelect = output<string>();

  protected readonly text = computed(() => {
    localeSignal();
    return {
      headline: this.headline() || t('ecoHeadline'),
      accent: this.accentWord() || t('ecoAccent'),
      subtitle: this.subtitle() || t('ecoSubtitle'),
      center: this.centerLabel() || t('ecoCenter'),
    };
  });

  protected readonly leftNodes = computed(() => this.nodes().filter((n) => n.side === 'left'));
  protected readonly rightNodes = computed(() => this.nodes().filter((n) => n.side === 'right'));

  protected onSelect(id: string): void {
    if (this.mode() === 'live') {
      this.nodeSelect.emit(id);
    }
  }
}
