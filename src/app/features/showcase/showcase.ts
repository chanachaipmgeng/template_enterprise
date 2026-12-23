import { NgComponentOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  signal,
  untracked,
  type Type,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { AppearanceService } from '../../core/appearance';
import { localeSignal, t } from '../../core/i18n';
import { ThemeService } from '../../core/theme.service';
import { SfButtonComponent } from '../../shared/sf/sf-button/sf-button';
import { SfButtonGroupComponent, SfButtonGroupValue } from '../../shared/sf/sf-button-group/sf-button-group';
import { PageHeadComponent } from '../../shared/ui/page-head/page-head';
import { PageWorkspaceComponent } from '../../shared/ui/page-workspace/page-workspace';
import {
  firstShowcaseDemo,
  isShowcaseGroup,
  resolveShowcaseDemo,
  showcaseDemoById,
  showcaseNavItems,
} from './demos';
import './embeds';
import { SHOWCASE_LOADERS } from './screens/loaders';

@Component({
  selector: 'app-showcase-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgComponentOutlet, PageWorkspaceComponent, PageHeadComponent, SfButtonComponent, SfButtonGroupComponent],
  template: `
    <app-page-workspace
      fit
      asideMode="left-nav"
      [asideTitle]="copy().title"
      [asideSubtitle]="copy().lead"
      [asideWidth]="248"
      [navItems]="demoNav()"
      [navSearch]="true"
      [navSearchPlaceholder]="copy().search"
      [navSearchEmpty]="copy().searchEmpty"
      [activeNavId]="demo()"
      (activeNavChange)="openDemo($event)"
    >
      <div head>
        <app-page-head [title]="copy().title" [description]="demoLabel()" [breadcrumb]="copy().crumb">
          <app-sf-button-group
            [attr.aria-label]="copy().theme"
            [items]="themeItems()"
            [value]="theme.theme()"
            (valueChange)="onTheme($event)"
          />
          <app-sf-button
            [content]="appearance.inspectorOpen() ? copy().closeInspector : copy().openInspector"
            variant="outline"
            size="small"
            iconCss="e-icons e-settings"
            [stateMotion]="true"
            (clicked)="appearance.toggleInspector()"
          />
        </app-page-head>
      </div>
      <div main>
        @for (frame of demoKey(); track frame.id) {
          <div class="kit ui-pop">
            @if (screen(); as component) {
              <ng-container [ngComponentOutlet]="component" />
            } @else if (loadError()) {
              <p class="ui-note">{{ loadError() }}</p>
            } @else {
              <p class="ui-note">{{ copy().loading }}</p>
            }
          </div>
        }
      </div>
    </app-page-workspace>
  `,
  styles: `
    .kit { display: grid; gap: var(--space-3-5); min-width: 0; }
  `,
})
export class ShowcasePage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly theme = inject(ThemeService);
  protected readonly appearance = inject(AppearanceService);

  protected readonly demo = signal(resolveShowcaseDemo(this.route.snapshot.paramMap.get('demo')));
  protected readonly group = signal(this.route.snapshot.queryParamMap.get('group') ?? '');
  /** One-item list so the screen wrapper is re-created (and replays its entrance) when the demo changes. */
  protected readonly demoKey = computed(() => [{ id: this.demo() }]);
  protected readonly demoNav = computed(() => showcaseNavItems(this.group()));
  protected readonly screen = signal<Type<unknown> | null>(null);
  protected readonly loadError = signal('');
  protected readonly copy = computed(() => {
    localeSignal();
    return {
      title: t('showcaseTitle'),
      lead: t('showcaseLead'),
      crumb: t('navWorkspace'),
      theme: t('showcaseTheme'),
      light: t('showcaseLight'),
      dark: t('showcaseDark'),
      openInspector: t('showcaseOpenInspector'),
      closeInspector: t('showcaseCloseInspector'),
      loading: t('showcaseLoading'),
      pick: t('showcasePick'),
      search: t('showcaseSearch'),
      searchEmpty: t('showcaseSearchEmpty'),
    };
  });
  protected readonly themeItems = computed(() => [
    { value: 'light', text: this.copy().light },
    { value: 'dark', text: this.copy().dark },
  ]);

  private loadSeq = 0;

  constructor() {
    effect(() => {
      this.demo();
      untracked(() => this.host.nativeElement.querySelector('.ws-aside__main')?.scrollTo({ top: 0 }));
    });
    effect(() => {
      const id = this.demo();
      untracked(() => void this.loadScreen(id));
    });
    this.route.paramMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      const raw = params.get('demo');
      const id = resolveShowcaseDemo(raw);
      this.demo.set(id);
      if (raw && raw !== id) {
        void this.router.navigate(['/showcase', id], { queryParamsHandling: 'preserve', replaceUrl: true });
      }
    });
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      const group = params.get('group') ?? '';
      this.group.set(isShowcaseGroup(group) ? group : '');
      const current = showcaseDemoById(this.demo());
      if (isShowcaseGroup(group) && current && current.group !== group) {
        const next = firstShowcaseDemo(group);
        void this.router.navigate(['/showcase', next.id], { queryParams: { group }, replaceUrl: true });
      }
    });
  }

  protected openDemo(id: string): void {
    if (id === this.demo()) return;
    const demo = showcaseDemoById(id);
    void this.router.navigate(['/showcase', id], {
      queryParams: demo ? { group: demo.group } : {},
    });
  }

  protected onTheme(value: SfButtonGroupValue): void {
    if (value === 'light' || value === 'dark') this.theme.applyTheme(value);
  }

  protected demoLabel(): string {
    return showcaseDemoById(this.demo())?.description ?? this.copy().pick;
  }

  private async loadScreen(id: string): Promise<void> {
    const seq = ++this.loadSeq;
    const loader = SHOWCASE_LOADERS[id];
    this.screen.set(null);
    this.loadError.set('');
    if (!loader) {
      this.loadError.set(t('showcaseLoadError'));
      return;
    }
    try {
      const component = await loader();
      if (seq !== this.loadSeq) return;
      this.screen.set(component);
    } catch {
      if (seq !== this.loadSeq) return;
      this.loadError.set(t('showcaseLoadError'));
    }
  }
}
