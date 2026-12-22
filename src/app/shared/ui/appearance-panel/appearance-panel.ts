import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import {
  AppearanceService,
  HEADER_TONES,
  NAV_TONES,
  PAPER_TONES,
  SHELL_LAYOUTS,
  SHELL_MODES,
  type HeaderTone,
  type NavTone,
  type PaperTone,
  type ShellLayout,
  type ShellMode,
} from '../../../core/appearance';
import { localeSignal, t } from '../../../core/i18n';
import { SHELL_TEMPLATES, ThemeService, type ShellTemplate } from '../../../core/theme.service';
import { LiquidIndicatorDirective } from '../../motion/liquid-indicator.directive';
import { SfButtonComponent } from '../../sf/sf-button/sf-button';

@Component({
  selector: 'app-appearance-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfButtonComponent, LiquidIndicatorDirective],
  template: `
    <div class="appearance-panel">
      @if (showHead()) {
        <div class="appearance-panel__head">
          <div>
            <h2>{{ copy().appearance }}</h2>
            <p class="fine">{{ copy().appearanceLead }}</p>
          </div>
          <app-sf-button [content]="copy().appearanceReset" variant="outline" size="small" (clicked)="reset()" />
        </div>
      } @else {
        <div class="choice-row">
          <app-sf-button [content]="copy().appearanceReset" variant="outline" size="small" (clicked)="reset()" />
        </div>
      }

      <section>
        <h3>{{ copy().theme }}</h3>
        <div class="choice-row">
          <app-sf-button
            [content]="theme.isDark() ? copy().useLight : copy().useDark"
            variant="outline"
            (clicked)="theme.toggleTheme()"
          />
        </div>
      </section>

      <section>
        <h3>{{ copy().paletteTitle }}</h3>
        <div class="swatches" role="list">
          @for (item of palettes(); track item.id) {
            <button
              type="button"
              class="swatch"
              role="listitem"
              [class.is-active]="theme.template() === item.id"
              [attr.data-template]="item.id"
              [attr.aria-pressed]="theme.template() === item.id"
              (click)="theme.applyTemplate(item.id)"
            >
              <span class="swatch__chip" aria-hidden="true"></span>
              <span>{{ item.label }}</span>
            </button>
          }
        </div>
      </section>

      <section>
        <h3>{{ copy().modeTitle }}</h3>
        <p class="fine">{{ copy().modeLead }}</p>
        <div class="choice-row choice-row--liquid" appLiquidIndicator=".choice.is-active" role="radiogroup" [attr.aria-label]="copy().modeTitle">
          @for (item of modes(); track item.id) {
            <label class="choice" [class.is-active]="appearance.mode() === item.id">
              <input
                class="ui-visually-hidden"
                type="radio"
                [name]="group() + '-mode'"
                [value]="item.id"
                [checked]="appearance.mode() === item.id"
                (change)="appearance.setMode(item.id)"
              />
              <span>{{ item.label }}</span>
            </label>
          }
        </div>
      </section>

      <section>
        <h3>{{ copy().layoutTitle }}</h3>
        <p class="fine">{{ copy().layoutLead }}</p>
        <div class="choice-row choice-row--liquid" appLiquidIndicator=".choice.is-active" role="radiogroup" [attr.aria-label]="copy().layoutTitle">
          @for (item of layouts(); track item.id) {
            <label class="choice" [class.is-active]="appearance.layout() === item.id">
              <input
                class="ui-visually-hidden"
                type="radio"
                [name]="group() + '-layout'"
                [value]="item.id"
                [checked]="appearance.layout() === item.id"
                (change)="appearance.setLayout(item.id)"
              />
              <span>{{ item.label }}</span>
            </label>
          }
        </div>
      </section>

      <section>
        <h3>{{ copy().navToneTitle }}</h3>
        <div class="tone-row" role="list">
          @for (item of navTones(); track item.id) {
            <button
              type="button"
              class="tone"
              role="listitem"
              [class.is-active]="appearance.navTone() === item.id"
              [attr.data-tone]="item.id"
              [attr.aria-pressed]="appearance.navTone() === item.id"
              [attr.aria-label]="item.label"
              (click)="appearance.setNavTone(item.id)"
            >
              <span class="tone__chip" aria-hidden="true"></span>
              <span>{{ item.label }}</span>
            </button>
          }
        </div>
      </section>

      <section>
        <h3>{{ copy().paperToneTitle }}</h3>
        <div class="tone-row" role="list">
          @for (item of paperTones(); track item.id) {
            <button
              type="button"
              class="tone"
              role="listitem"
              [class.is-active]="appearance.paperTone() === item.id"
              [attr.data-tone]="item.id"
              [attr.aria-pressed]="appearance.paperTone() === item.id"
              [attr.aria-label]="item.label"
              (click)="appearance.setPaperTone(item.id)"
            >
              <span class="tone__chip" aria-hidden="true"></span>
              <span>{{ item.label }}</span>
            </button>
          }
        </div>
      </section>

      <section>
        <h3>{{ copy().headerToneTitle }}</h3>
        <div class="tone-row" role="list">
          @for (item of headerTones(); track item.id) {
            <button
              type="button"
              class="tone"
              role="listitem"
              [class.is-active]="appearance.headerTone() === item.id"
              [attr.data-tone]="item.id"
              [attr.aria-pressed]="appearance.headerTone() === item.id"
              [attr.aria-label]="item.label"
              (click)="appearance.setHeaderTone(item.id)"
            >
              <span class="tone__chip" aria-hidden="true"></span>
              <span>{{ item.label }}</span>
            </button>
          }
        </div>
      </section>
    </div>
  `,
  styles: `
    .appearance-panel { display: grid; gap: var(--space-4); }
    .appearance-panel__head { display: flex; justify-content: space-between; gap: var(--space-3); align-items: flex-start; }
    h2, h3 { margin: 0; }
    h2 { font-size: var(--text-lg); }
    h3 { font-size: var(--text-sm); margin-bottom: var(--space-2); }
    .fine { margin: var(--space-1) 0 var(--space-2); }
    section { min-width: 0; }
    .choice-row, .tone-row, .swatches { display: flex; flex-wrap: wrap; gap: var(--space-2); }
    .choice, .tone, .swatch {
      display: inline-flex;
      align-items: center;
      gap: var(--space-2);
      min-height: 40px;
      padding: var(--space-2) var(--space-2-5);
      border-radius: var(--radius-sm);
      border: 1px solid var(--line);
      background: color-mix(in srgb, var(--surface) 88%, transparent);
      color: inherit;
      font: inherit;
      cursor: pointer;
      transition:
        border-color var(--ui-dur) var(--ui-ease),
        box-shadow var(--ui-dur) var(--ui-ease),
        background-color var(--ui-dur) var(--ui-ease),
        color var(--ui-dur) var(--ui-ease),
        transform var(--ui-dur) var(--ui-ease);
    }
    .choice:active, .tone:active, .swatch:active { transform: scale(0.97); transition-duration: var(--ui-dur-press); }
    .choice.is-active, .tone.is-active, .swatch.is-active {
      border-color: var(--primary);
      box-shadow: 0 0 0 3px color-mix(in srgb, var(--primary) 18%, transparent);
    }
    .choice:hover, .tone:hover, .swatch:hover {
      border-color: color-mix(in srgb, var(--primary) 42%, var(--line));
      box-shadow: var(--shadow-card);
    }
    /* Segmented rows: the liquid indicator carries the active surface, labels stay transparent on top of it. */
    .choice-row--liquid {
      gap: var(--space-0-5);
      padding: var(--space-1);
      border: 1px solid var(--line);
      border-radius: calc(var(--radius-sm) + 4px);
      background: color-mix(in srgb, var(--surface) 88%, transparent);
    }
    .choice-row--liquid .choice {
      position: relative;
      z-index: 1;
      border-color: transparent;
      background: transparent;
      box-shadow: none;
      transition: color calc(var(--ui-dur) * 1.4) var(--ui-ease);
    }
    .choice-row--liquid .choice:hover { border-color: transparent; box-shadow: none; background: color-mix(in srgb, var(--primary) 8%, transparent); }
    .choice-row--liquid .choice.is-active { border-color: transparent; box-shadow: none; background: transparent; color: var(--primary-bright, var(--primary)); }
    .choice:has(input:focus-visible), .tone:focus-visible, .swatch:focus-visible {
      outline: 2px solid var(--primary-bright);
      outline-offset: 2px;
    }
    .swatch { flex-direction: column; align-items: flex-start; min-width: 88px; }
    .swatch__chip, .tone__chip {
      width: 100%;
      height: 18px;
      border-radius: var(--radius-xs);
      background: linear-gradient(135deg, var(--swatch-a, var(--primary)), var(--swatch-b, var(--ai-accent)));
    }
    .tone__chip { width: 18px; height: 18px; border-radius: var(--radius-pill); }
    .swatch[data-template='royal'] { --swatch-a: #3154cc; --swatch-b: #7c5cff; }
    .swatch[data-template='ocean'] { --swatch-a: #0e7490; --swatch-b: #22d3ee; }
    .swatch[data-template='forest'] { --swatch-a: #047857; --swatch-b: #34d399; }
    .swatch[data-template='sunset'] { --swatch-a: #c2410c; --swatch-b: #fb7185; }
    .swatch[data-template='slate'] { --swatch-a: #334155; --swatch-b: #94a3b8; }
    .swatch[data-template='berry'] { --swatch-a: #be185d; --swatch-b: #e879f9; }
    .tone[data-tone='auto'] { --swatch-a: var(--primary); --swatch-b: var(--ai-accent); }
    .tone[data-tone='ink'] { --swatch-a: #0b1020; --swatch-b: #1e293b; }
    .tone[data-tone='paper'] { --swatch-a: #f8fafc; --swatch-b: #e2e8f0; }
    .tone[data-tone='accent'] { --swatch-a: var(--brand-1); --swatch-b: var(--brand-3); }
    .tone[data-tone='slate'] { --swatch-a: #334155; --swatch-b: #64748b; }
    .tone[data-tone='ocean'] { --swatch-a: #0e7490; --swatch-b: #06b6d4; }
    .tone[data-tone='forest'] { --swatch-a: #047857; --swatch-b: #10b981; }
    .tone[data-tone='wine'] { --swatch-a: #9f1239; --swatch-b: #4c0519; }
    .tone[data-tone='mist'] { --swatch-a: #dbe7f5; --swatch-b: #94a3b8; }
    .tone[data-tone='warm'] { --swatch-a: #f7f1e8; --swatch-b: #c4b4a4; }
    .tone[data-tone='cool'] { --swatch-a: #d7eef6; --swatch-b: #67a3b8; }
    .tone[data-tone='glass'] { --swatch-a: color-mix(in srgb, var(--surface) 40%, transparent); --swatch-b: var(--primary); }
    .tone[data-tone='solid'] { --swatch-a: var(--surface); --swatch-b: var(--line); }
  `,
})
export class AppearancePanelComponent {
  readonly group = input('appearance');
  readonly showHead = input(true);
  protected readonly appearance = inject(AppearanceService);
  protected readonly theme = inject(ThemeService);
  protected readonly copy = computed(() => {
    localeSignal();
    return {
      appearance: t('appearance'),
      appearanceLead: t('appearanceLead'),
      appearanceReset: t('appearanceReset'),
      theme: t('theme'),
      useLight: t('useLight'),
      useDark: t('useDark'),
      paletteTitle: t('paletteTitle'),
      modeTitle: t('modeTitle'),
      modeLead: t('modeLead'),
      layoutTitle: t('layoutTitle'),
      layoutLead: t('layoutLead'),
      navToneTitle: t('navToneTitle'),
      paperToneTitle: t('paperToneTitle'),
      headerToneTitle: t('headerToneTitle'),
    };
  });
  protected readonly palettes = computed(() => {
    localeSignal();
    const labels: Record<ShellTemplate, string> = {
      royal: t('templateRoyal'),
      ocean: t('templateOcean'),
      forest: t('templateForest'),
      sunset: t('templateSunset'),
      slate: t('templateSlate'),
      berry: t('templateBerry'),
    };
    return SHELL_TEMPLATES.map((item) => ({ id: item.id, label: labels[item.id] }));
  });
  protected readonly modes = computed(() => {
    localeSignal();
    const labels: Record<ShellMode, string> = {
      modern: t('modeModern'),
      classic: t('modeClassic'),
      regular: t('modeRegular'),
    };
    return SHELL_MODES.map((id) => ({ id, label: labels[id] }));
  });
  protected readonly layouts = computed(() => {
    localeSignal();
    const labels: Record<ShellLayout, string> = {
      sidebar: t('layoutSidebar'),
      rail: t('layoutRail'),
      top: t('layoutTop'),
      inset: t('layoutInset'),
      floating: t('layoutFloating'),
      nested: t('layoutNested'),
    };
    return SHELL_LAYOUTS.map((id) => ({ id, label: labels[id] }));
  });
  protected readonly navTones = computed(() => toneList(NAV_TONES, navToneLabel));
  protected readonly paperTones = computed(() => toneList(PAPER_TONES, paperToneLabel));
  protected readonly headerTones = computed(() => toneList(HEADER_TONES, headerToneLabel));

  protected reset(): void {
    this.appearance.reset();
    this.theme.applyTemplate('royal');
  }
}

function toneList<T extends string>(ids: readonly T[], labelOf: (id: T) => string): { id: T; label: string }[] {
  localeSignal();
  return ids.map((id) => ({ id, label: labelOf(id) }));
}

function navToneLabel(id: NavTone): string {
  const map: Record<NavTone, string> = {
    auto: t('toneAuto'),
    ink: t('toneInk'),
    paper: t('tonePaper'),
    accent: t('toneAccent'),
    slate: t('toneSlate'),
    ocean: t('toneOcean'),
    forest: t('toneForest'),
    wine: t('toneWine'),
  };
  return map[id];
}

function paperToneLabel(id: PaperTone): string {
  const map: Record<PaperTone, string> = {
    auto: t('toneAuto'),
    mist: t('toneMist'),
    slate: t('toneSlate'),
    warm: t('toneWarm'),
    cool: t('toneCool'),
    ink: t('toneInk'),
  };
  return map[id];
}

function headerToneLabel(id: HeaderTone): string {
  const map: Record<HeaderTone, string> = {
    auto: t('toneAuto'),
    glass: t('toneGlass'),
    solid: t('toneSolid'),
    accent: t('toneAccent'),
    ink: t('toneInk'),
    paper: t('tonePaper'),
  };
  return map[id];
}
