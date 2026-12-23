import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { localeSignal, t } from '../../../core/i18n';
import { MotionWrapperComponent } from '../../../shared/motion/motion-wrapper';
import { HeaderTabsComponent, type HeaderTab } from '../../../shared/ui';
import { COMPANY_TABS, companyTab, type CompanyTab } from './company-model';

/**
 * Company profile showcase: history and vision on one stage.
 * Sample copy only. Nothing here is loaded from a server or an outside image.
 */
@Component({
  selector: 'app-showcase-company-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HeaderTabsComponent, MotionWrapperComponent],
  template: `
    <section class="company ui-split-box" aria-labelledby="company-title">
      <div class="company-stage">
        <div class="company-backdrop" aria-hidden="true">
          <span class="company-blob company-blob--a"></span>
          <span class="company-blob company-blob--b"></span>
          <span class="company-blob company-blob--c"></span>
        </div>

        <div class="company-art ui-rise">
          <span class="company-art__wash" aria-hidden="true"></span>
          <span class="ui-grain" aria-hidden="true"></span>
          <div class="company-brand">
            <span class="ui-brand-mark ui-pop" aria-hidden="true">{{ productMark }}</span>
            <span>
              <strong>{{ productName }}</strong>
              <span class="company-kicker">{{ copy().kicker }}</span>
            </span>
          </div>
          <p class="ui-eyebrow ui-rise" style="--i: 1">{{ copy().eyebrow }}</p>
          <h2 id="company-title" class="ui-heading-1 ui-rise" style="--i: 2">{{ copy().title }}</h2>
          <p class="ui-lead ui-rise" style="--i: 3">{{ copy().lead }}</p>
        </div>

        <app-motion-wrapper class="company-glass-wrap" variant="scale-glass" [borderBeam]="true" [delay]="80">
          <div class="company-glass ui-glass-card">
            <app-header-tabs
              variant="pill"
              [tabs]="tabs()"
              [(value)]="tab"
              [label]="copy().tabsLabel"
            />
          </div>
        </app-motion-wrapper>

        @for (pane of panes; track pane) {
          @if (active() === pane) {
            <div class="company-panel" role="tabpanel" [attr.aria-label]="pane === 'history' ? copy().tabHistory : copy().tabVision">
              @if (pane === 'history') {
                <article class="company-card company-card--mark ui-glass-card ui-rise">
                  <p class="ui-eyebrow">{{ copy().logoTitle }}</p>
                  <div class="company-mark" aria-hidden="true">
                    <span class="ui-brand-mark ui-pop">{{ productMark }}</span>
                  </div>
                  <h3 class="company-card__title">{{ productName }}</h3>
                  <p class="ui-note">{{ copy().logoLead }}</p>
                </article>
                <article class="company-card ui-glass-card ui-rise" style="--i: 1">
                  <p class="ui-eyebrow">{{ copy().historyTitle }}</p>
                  <h3 class="company-card__title">{{ copy().historyLead }}</h3>
                  <p class="company-card__body">{{ copy().historyBody }}</p>
                </article>
              } @else {
                <article class="company-card company-card--wide ui-glass-card ui-rise">
                  <p class="ui-eyebrow">{{ copy().visionTitle }}</p>
                  <h3 class="company-card__title">{{ copy().visionLead }}</h3>
                  <blockquote class="company-quote">{{ copy().visionQuote }}</blockquote>
                </article>
                <article class="company-card company-card--wide ui-glass-card ui-rise" style="--i: 1">
                  <p class="ui-eyebrow">{{ copy().missionTitle }}</p>
                  <h3 class="company-card__title">{{ copy().missionLead }}</h3>
                  <p class="company-card__body">{{ copy().missionBody }}</p>
                </article>
              }
            </div>
          }
        }
      </div>
    </section>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .company { min-width: 0; }
    .company-stage {
      position: relative;
      isolation: isolate;
      overflow: hidden;
      display: grid;
      gap: var(--space-4);
      min-width: 0;
      padding: var(--space-5);
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-panel);
      background: color-mix(in srgb, var(--surface-glass) 82%, transparent);
    }
    .company-backdrop { position: absolute; inset: 0; z-index: var(--z-below); pointer-events: none; }
    .company-backdrop::after {
      content: '';
      position: absolute;
      inset: 0;
      background: radial-gradient(ellipse at 50% 28%, transparent 36%, color-mix(in srgb, var(--paper) 48%, transparent) 100%);
    }
    .company-blob {
      position: absolute;
      width: 28rem;
      height: 28rem;
      border-radius: 50%;
      filter: blur(48px);
      opacity: 0.9;
      animation: company-float var(--atmosphere-drift, 46s) ease-in-out infinite alternate;
    }
    .company-blob--a {
      top: -10rem;
      left: -8rem;
      background: radial-gradient(circle, color-mix(in srgb, var(--brand-2) 46%, transparent), transparent 66%);
    }
    .company-blob--b {
      right: -9rem;
      top: 2rem;
      background: radial-gradient(circle, color-mix(in srgb, var(--ai-accent) 40%, transparent), transparent 66%);
      animation-duration: calc(var(--atmosphere-drift, 46s) * 0.8);
      animation-direction: alternate-reverse;
    }
    .company-blob--c {
      bottom: -12rem;
      left: 28%;
      background: radial-gradient(circle, color-mix(in srgb, var(--coral) 30%, transparent), transparent 66%);
      animation-duration: calc(var(--atmosphere-drift, 46s) * 1.15);
    }
    @keyframes company-float {
      from { transform: translate3d(-4%, -3%, 0) scale(1); }
      to { transform: translate3d(5%, 4%, 0) scale(1.08); }
    }
    @media (prefers-reduced-motion: reduce) {
      :host-context(html:not([data-motion='full'])) .company-blob { animation: none; }
    }
    :host-context(html[data-motion='reduce']) .company-blob { animation: none; }

    .company-art, .company-glass-wrap, .company-panel { position: relative; z-index: var(--z-base); min-width: 0; }
    .company-art {
      overflow: hidden;
      display: grid;
      align-content: start;
      gap: var(--space-2);
      min-height: 14rem;
      padding: var(--space-5);
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-rail);
      background: color-mix(in srgb, var(--surface) 72%, var(--brand-2) 10%);
      box-shadow: var(--shadow-floating);
    }
    .company-art__wash {
      position: absolute;
      inset: 0;
      background:
        radial-gradient(62% 70% at 22% 74%, color-mix(in srgb, var(--brand-2) 72%, transparent), transparent 70%),
        radial-gradient(56% 62% at 84% 24%, color-mix(in srgb, var(--ai-accent) 66%, transparent), transparent 70%),
        radial-gradient(48% 48% at 64% 92%, color-mix(in srgb, var(--coral) 52%, transparent), transparent 72%);
      filter: saturate(1.25);
    }
    .company-brand, .company-art .ui-eyebrow, .company-art .ui-heading-1, .company-art .ui-lead {
      position: relative;
      z-index: var(--z-base);
    }
    .company-brand { display: flex; align-items: center; gap: var(--space-2-5); }
    .company-brand span:last-child { display: grid; line-height: var(--leading-tight); }
    .company-kicker {
      color: var(--primary-bright);
      font-size: var(--text-xs);
      font-weight: 700;
      letter-spacing: var(--tracking-label);
    }
    .company-art .ui-heading-1, .company-art .ui-lead, .company-art .ui-eyebrow { margin: 0; }
    .company-glass-wrap { width: 100%; }
    .company-glass {
      width: fit-content;
      max-width: 100%;
      padding: var(--space-2);
      background: color-mix(in srgb, var(--surface) 74%, transparent);
    }
    .company-panel {
      display: grid;
      grid-template-columns: minmax(14rem, 18rem) minmax(0, 1fr);
      gap: var(--space-4);
      align-items: stretch;
    }
    .company-card {
      display: grid;
      align-content: start;
      gap: var(--space-3);
      min-width: 0;
      padding: var(--space-5);
      background: color-mix(in srgb, var(--surface) 74%, transparent);
    }
    .company-card--wide { grid-column: 1 / -1; }
    .company-card .ui-eyebrow, .company-card__title, .company-card__body, .company-quote { margin: 0; }
    .company-card__title { font-size: var(--text-lg); letter-spacing: -0.02em; }
    .company-card__body, .company-quote {
      color: var(--ink);
      font-size: var(--text-md);
      line-height: 1.65;
    }
    .company-quote {
      padding-inline-start: var(--space-4);
      border-inline-start: 3px solid var(--primary);
      font-size: var(--text-lg);
      font-weight: 600;
    }
    .company-mark {
      display: grid;
      place-items: center;
      min-height: 8.5rem;
      border-radius: var(--radius-panel);
      background:
        radial-gradient(70% 80% at 30% 30%, color-mix(in srgb, var(--brand-2) 34%, transparent), transparent 70%),
        color-mix(in srgb, var(--surface-glass) 80%, transparent);
    }
    .company-mark .ui-brand-mark { width: 4.5rem; height: 4.5rem; font-size: var(--text-xl); }
    @container (max-width: 44rem) {
      .company-stage { padding: var(--space-3); }
      .company-art { min-height: 0; padding: var(--space-4); border-radius: var(--radius-panel); }
      .company-panel { grid-template-columns: minmax(0, 1fr); }
      .company-glass { width: 100%; }
    }
  `,
})
export class ShowcaseCompanyScreen {
  protected readonly productMark = environment.productMark;
  protected readonly productName = environment.productName;
  protected readonly panes = COMPANY_TABS;
  protected readonly tab = signal('history');
  protected readonly active = computed<CompanyTab>(() => companyTab(this.tab()));
  protected readonly tabs = computed<HeaderTab[]>(() => {
    localeSignal();
    return [
      { id: 'history', label: t('companyTabHistory') },
      { id: 'vision', label: t('companyTabVision') },
    ];
  });
  protected readonly copy = computed(() => {
    localeSignal();
    return {
      kicker: t('companyKicker'),
      eyebrow: t('companyEyebrow'),
      title: t('companyTitle'),
      lead: t('companyLead'),
      tabsLabel: t('companyTabsLabel'),
      tabHistory: t('companyTabHistory'),
      tabVision: t('companyTabVision'),
      logoTitle: t('companyLogoTitle'),
      logoLead: t('companyLogoLead'),
      historyTitle: t('companyHistoryTitle'),
      historyLead: t('companyHistoryLead'),
      historyBody: t('companyHistoryBody'),
      visionTitle: t('companyVisionTitle'),
      visionLead: t('companyVisionLead'),
      visionQuote: t('companyVisionQuote'),
      missionTitle: t('companyMissionTitle'),
      missionLead: t('companyMissionLead'),
      missionBody: t('companyMissionBody'),
    };
  });
}
