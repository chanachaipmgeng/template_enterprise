import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';
import { localeSignal, t } from '../../../core/i18n';
import { PreferencesService } from '../../../core/preferences';
import { ThemeService } from '../../../core/theme.service';
import { environment } from '../../../../environments/environment';
import { MotionWrapperComponent } from '../../motion/motion-wrapper';
import { EcosystemHubComponent, type EcosystemHubNode } from '../ecosystem-hub/ecosystem-hub';

export type StatusLayout = 'simple' | 'visual' | 'highlights';

export const STATUS_LAYOUTS: readonly StatusLayout[] = ['simple', 'visual', 'highlights'];

/** Reads `?layout=` so every layout of a status page can be previewed from the address bar. */
export function parseStatusLayout(value: string | null | undefined): StatusLayout | null {
  return STATUS_LAYOUTS.find((layout) => layout === value) ?? null;
}

/**
 * Full-screen frame for sign-out, unlock, 404 and coming-soon pages.
 * Follows the three layouts of the Syncfusion UI kit blocks: a lone card, a card beside artwork,
 * or a card beside a highlights panel.
 */
@Component({
  selector: 'app-status-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MotionWrapperComponent, EcosystemHubComponent],
  host: { '[class.is-embedded]': 'embedded()' },
  template: `
    <div class="ss" [attr.data-layout]="layout()">
      @if (!embedded()) {
      <header class="ss-bar">
        <div class="ss-brand">
          <span class="ui-brand-mark" aria-hidden="true">{{ productMark }}</span>
          <strong>{{ copy().productName }}</strong>
        </div>
        <div class="ss-tools">
          <div class="ss-lang" role="group" [attr.aria-label]="copy().language">
            <button
              type="button"
              class="ui-chip"
              [class.is-active]="prefs.locale() === 'th'"
              [attr.aria-pressed]="prefs.locale() === 'th'"
              (click)="prefs.setLocale('th')"
            >
              {{ copy().thai }}
            </button>
            <button
              type="button"
              class="ui-chip"
              [class.is-active]="prefs.locale() === 'en'"
              [attr.aria-pressed]="prefs.locale() === 'en'"
              (click)="prefs.setLocale('en')"
            >
              {{ copy().english }}
            </button>
          </div>
          <button type="button" class="ui-chip" (click)="theme.toggleTheme()">
            {{ theme.isDark() ? copy().lightMode : copy().darkMode }}
          </button>
        </div>
      </header>
      }

      <main class="ss-stage">
        @if (layout() === 'highlights') {
          <section class="ss-side ss-side--highlights">
            <h1 class="ui-heading-1">{{ copy().welcomeTitle }}</h1>
            <p class="ui-lead ss-side__lead">{{ copy().welcomeLead }}</p>
            <ul class="ss-bullets">
              @for (bullet of bullets(); track bullet) {
                <li>
                  <span class="ss-bullets__tick" aria-hidden="true"></span>
                  {{ bullet }}
                </li>
              }
            </ul>
          </section>
        }
        @if (layout() === 'visual') {
          <section class="ss-side ss-side--visual" aria-hidden="true">
            <div class="ss-art">
              <span class="ss-art__orb ss-art__orb--a"></span>
              <span class="ss-art__orb ss-art__orb--b"></span>
              <span class="ss-art__orb ss-art__orb--c"></span>
              <app-ecosystem-hub
                mode="showcase"
                [centerBrand]="copy().productName"
                centerLabel=""
                [nodes]="hubNodes()"
                [showHeader]="false"
              />
            </div>
          </section>
        }

        <app-motion-wrapper variant="scale-glass" [borderBeam]="true" [delay]="80">
          <section class="ss-card ui-glass-card" [attr.aria-labelledby]="titleId">
            @if (badge()) {
              <div class="ss-badge ui-gradient-text" aria-hidden="true">{{ badge() }}</div>
            }
            <h2 class="ui-heading-2" [id]="titleId">{{ title() }}</h2>
            @if (lead()) {
              <p class="ui-lead">{{ lead() }}</p>
            }
            <ng-content />
            <div class="ss-actions">
              <ng-content select="[actions]" />
            </div>
            <p class="ss-foot fine">
              <ng-content select="[foot]" />
            </p>
          </section>
        </app-motion-wrapper>
      </main>
    </div>
  `,
  styles: `
    :host { display: block; min-height: 100dvh; }
    :host(.is-embedded) { min-height: 0; }
    :host(.is-embedded) .ss { min-height: min(680px, 74dvh); grid-template-rows: 1fr; padding: 0; }
    .ss {
      container: ss / inline-size;
      min-height: 100dvh;
      display: grid;
      grid-template-rows: auto 1fr;
      padding: max(var(--space-4), env(safe-area-inset-top, 0px))
        max(var(--space-4), env(safe-area-inset-right, 0px))
        max(var(--space-5), env(safe-area-inset-bottom, 0px))
        max(var(--space-4), env(safe-area-inset-left, 0px));
    }
    .ss-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-3); margin-bottom: var(--space-5); }
    .ss-brand { display: flex; align-items: center; gap: var(--space-2-5); }
    .ss-brand strong { font-size: var(--text-md); }
    .ss-tools { display: flex; flex-wrap: wrap; gap: var(--space-2); align-items: center; }
    .ss-lang { display: flex; gap: var(--space-1-5); }

    .ss-stage {
      display: grid;
      gap: var(--space-6);
      align-items: center;
      align-content: center;
      width: min(1120px, 100%);
      margin-inline: auto;
    }
    [data-layout='simple'] .ss-stage { width: min(460px, 100%); }
    .ss-card { display: flex; flex-direction: column; gap: var(--space-3); min-width: 0; }
    .ss-badge {
      font-size: clamp(3.4rem, 9vw, 5.2rem);
      line-height: 1;
      font-weight: 800;
      letter-spacing: -0.04em;
    }
    .ss-actions { display: flex; flex-wrap: wrap; gap: var(--space-2-5); align-items: center; margin-top: var(--space-1); }
    .ss-actions:empty { display: none; }
    .ss-foot { margin: var(--space-1) 0 0; }
    .ss-foot:empty { display: none; }

    .ss-side { display: grid; gap: var(--space-3-5); min-width: 0; align-content: center; }
    .ss-side h1 { max-width: 16ch; }
    .ss-side__lead { max-width: 42ch; }
    .ss-bullets { list-style: none; margin: var(--space-1) 0 0; padding: 0; display: grid; gap: var(--space-2-5); }
    .ss-bullets li { display: flex; align-items: center; gap: var(--space-2-5); font-weight: 600; }
    .ss-bullets__tick {
      flex: none;
      width: 22px;
      height: 22px;
      border-radius: 50%;
      background: var(--primary);
      position: relative;
    }
    .ss-bullets__tick::after {
      content: '';
      position: absolute;
      left: 7px;
      top: 5px;
      width: 5px;
      height: 9px;
      border: solid var(--on-primary);
      border-width: 0 2px 2px 0;
      transform: rotate(40deg);
    }
    .ss-art {
      position: relative;
      display: grid;
      place-items: center;
      min-height: 320px;
      padding: var(--space-5);
      border-radius: 28px;
      overflow: hidden;
      border: 1px solid var(--border-glass);
      background:
        radial-gradient(90% 70% at 15% 10%, color-mix(in oklab, var(--primary) 32%, transparent), transparent 65%),
        radial-gradient(80% 70% at 90% 90%, color-mix(in oklab, var(--ai-accent) 30%, transparent), transparent 65%),
        color-mix(in oklab, var(--surface) 80%, transparent);
    }
    .ss-art__orb { position: absolute; border-radius: 50%; filter: blur(34px); opacity: 0.55; pointer-events: none; }
    .ss-art__orb--a { width: 180px; height: 180px; left: -40px; top: 30px; background: var(--primary); }
    .ss-art__orb--b { width: 160px; height: 160px; right: -30px; bottom: 10px; background: var(--ai-accent); }
    .ss-art__orb--c { width: 110px; height: 110px; right: 30%; top: -30px; background: var(--cyan); }
    .ss-art app-ecosystem-hub { position: relative; width: 100%; }

    @container ss (inline-size > 56rem) {
      [data-layout='visual'] .ss-stage { grid-template-columns: minmax(22rem, 26.5rem) minmax(0, 1fr); gap: var(--space-8); }
      [data-layout='highlights'] .ss-stage { grid-template-columns: minmax(0, 1.1fr) minmax(22rem, 26.5rem); gap: var(--space-9); }
    }
    @container ss (inline-size <= 56rem) {
      [data-layout='visual'] .ss-side { order: 2; }
      .ss-side--highlights { text-align: left; }
    }
    @container ss (inline-size < 40rem) {
      .ss-side--visual { display: none; }
    }
  `,
})
export class StatusScreenComponent {
  protected readonly theme = inject(ThemeService);
  protected readonly prefs = inject(PreferencesService);
  private readonly route = inject(ActivatedRoute);

  /** Default layout. A valid `?layout=` query value wins. */
  readonly defaultLayout = input<StatusLayout>('highlights');
  /** Inside the app shell: drop the brand bar and the full-viewport height. */
  readonly embedded = input(false);
  readonly title = input.required<string>();
  readonly lead = input('');
  /** Large lead glyph above the title, e.g. "404". */
  readonly badge = input('');

  private static nextId = 1;
  protected readonly titleId = `ss-title-${StatusScreenComponent.nextId++}`;
  protected readonly productMark = environment.productMark;

  private readonly queryLayout = toSignal(
    this.route.queryParamMap.pipe(map((params) => parseStatusLayout(params.get('layout')))),
    { initialValue: parseStatusLayout(this.route.snapshot.queryParamMap.get('layout')) },
  );
  protected readonly layout = computed(() => this.queryLayout() ?? this.defaultLayout());

  protected readonly copy = computed(() => {
    localeSignal();
    return {
      productName: t('productName'),
      language: t('language'),
      thai: t('thai'),
      english: t('english'),
      lightMode: t('lightMode'),
      darkMode: t('darkMode'),
      welcomeTitle: t('statusWelcomeTitle'),
      welcomeLead: t('statusWelcomeLead'),
    };
  });
  protected readonly bullets = computed(() => {
    localeSignal();
    return [t('statusBullet1'), t('statusBullet2'), t('statusBullet3'), t('statusBullet4')];
  });
  protected readonly hubNodes = computed<readonly EcosystemHubNode[]>(() => {
    localeSignal();
    return [
      { id: 'inbox', label: t('loginNodeInbox'), sublabel: t('loginNodeInboxLead'), tone: 'primary', side: 'left' },
      { id: 'files', label: t('loginNodeFiles'), sublabel: t('loginNodeFilesLead'), tone: 'coral', side: 'left' },
      { id: 'people', label: t('loginNodePeople'), sublabel: t('loginNodePeopleLead'), tone: 'violet', side: 'right' },
      { id: 'report', label: t('loginNodeReport'), sublabel: t('loginNodeReportLead'), tone: 'cyan', side: 'right' },
    ];
  });
}
