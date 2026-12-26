import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  computed,
  effect,
  inject,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { DiagramTools, type DiagramComponent, type DiagramModel } from '@syncfusion/ej2-angular-diagrams';
import { environment } from '../../../../environments/environment';
import { copyText } from '../../../core/clipboard';
import { localeSignal, t } from '../../../core/i18n';
import { isMotionReduced } from '../../../core/motion';
import { ShellNotice } from '../../../core/shell-notice';
import { ThemeService } from '../../../core/theme.service';
import { SfButtonComponent } from '../../../shared/sf/sf-button/sf-button';
import { SfDiagramComponent } from '../../../shared/sf/sf-diagram/sf-diagram';
import { SF_DIAGRAM_ORG_PROVIDERS } from '../../../shared/sf/sf-diagram/sf-diagram.providers';
import { ModalActionsComponent, ModalComponent } from '../../../shared/ui';
import {
  ORG_ALIGNMENTS,
  ORG_DENSITIES,
  ORG_DEPTS,
  ORG_ORIENTATIONS,
  ORG_PEOPLE,
  ORG_UNITS,
  buildOrgConnectors,
  buildOrgNodes,
  orgAffiliation,
  orgDeptLabel,
  orgIcon,
  orgInitials,
  orgReports,
  orgTitle,
  type OrgAlignment,
  type OrgCardCopy,
  type OrgDensity,
  type OrgOrientation,
  type OrgPerson,
} from '../org-chart.data';
import {
  applyOrgLayout,
  applyOrgSearch,
  clampZoom,
  iconNodeId,
  nextAssistant,
  orgUnitTree,
  sliderNumber,
  uniquePositions,
  visibleFromFilters,
} from '../org-chart.model';
import { OrgChartHeroComponent } from './org-chart-hero';
import { OrgChartPanelComponent } from './org-chart-panel';
import { OrgChartToolsComponent } from './org-chart-tools';
import { OrgChartZoomComponent } from './org-chart-zoom';

@Component({
  selector: 'app-showcase-orgchart-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [...SF_DIAGRAM_ORG_PROVIDERS],
  imports: [
    ModalComponent,
    ModalActionsComponent,
    SfDiagramComponent,
    SfButtonComponent,
    OrgChartHeroComponent,
    OrgChartToolsComponent,
    OrgChartPanelComponent,
    OrgChartZoomComponent,
  ],
  template: `
    <section class="oc-page ui-split-box" aria-labelledby="org-chart-title">
      <app-org-chart-hero
        [productMark]="productMark"
        [productName]="productName"
        [kicker]="copy().kicker"
        [eyebrow]="copy().eyebrow"
        [title]="copy().title"
        [lead]="copy().lead"
      />

      <app-org-chart-tools
        [copy]="toolsCopy()"
        [draftQuery]="draftQuery()"
        [position]="position()"
        [positionData]="positionData()"
        [unitTree]="unitTree()"
        [unitValue]="unitValue()"
        [status]="statusText()"
        (draftQueryChange)="draftQuery.set($event)"
        (submitted)="onSearchSubmit($event)"
        (searched)="runSearch()"
        (resetRequested)="resetSearch()"
        (positionChange)="onPosition($event)"
        (unitChange)="onUnit($event)"
      />

      <div class="oc">
        <div class="oc-toolbar">
          <div class="oc-actions">
            <app-sf-button [content]="copy().relayout" iconCss="e-icons e-refresh" (clicked)="relayout(true)" />
            <app-sf-button [content]="copy().addAssistant" iconCss="e-icons e-plus" variant="primary" (clicked)="addAssistant()" />
          </div>
        </div>

        <div class="oc-stage">
          <div class="oc-canvas" #canvas>
            @for (chart of [structure()]; track chart) {
              <app-sf-diagram
                [nodes]="chart.nodes"
                [connectors]="chart.connectors"
                [snapping]="false"
                [undoRedo]="false"
                [options]="chartOptions()"
                height="640px"
                (ready)="onReady()"
                (zoomChange)="onZoomChange($event)"
              />
            }
            <app-org-chart-zoom
              [copy]="zoomCopy()"
              [zoom]="zoom()"
              (stepped)="stepZoom($event)"
              (slid)="onZoomSlide($event)"
              (fitted)="fit()"
            />
          </div>

          <app-org-chart-panel
            [copy]="panelCopy()"
            [name]="selected().name"
            [title]="selectedTitle()"
            [initials]="initials()"
            [tone]="tone()"
            [deptLabel]="deptLabel()"
            [reportsText]="reportsText()"
            [orientation]="orientation()"
            [alignment]="alignment()"
            [density]="density()"
            [orientationItems]="orientationItems()"
            [alignmentItems]="alignmentItems()"
            [densityItems]="densityItems()"
            [hSpacing]="hSpacing()"
            [vSpacing]="vSpacing()"
            [expandable]="expandable()"
            (focused)="focusSelected()"
            (detailOpened)="openDetail(selected().id)"
            (orientationChange)="orientation.set($event)"
            (alignmentChange)="alignment.set($event)"
            (densityChange)="density.set($event)"
            (hSpacingChange)="onSpacing('h', $event)"
            (vSpacingChange)="onSpacing('v', $event)"
            (expandableChange)="expandable.set($event)"
            (restored)="reset()"
          />
        </div>
      </div>
    </section>

    <app-modal #detailModal [title]="detailTitle()" [subtitle]="detailPerson()?.name ?? ''" [(open)]="detailOpen" size="md">
      @if (detailModal.mounted() && detailPerson(); as person) {
        @if (profileView()) {
          <div class="oc-detail">
            <p class="ui-note">{{ copy().profileLead }}</p>
            <p><strong>{{ person.name }}</strong></p>
            <p>{{ titleOf(person) }}</p>
            <p>{{ affiliationOf(person) }}</p>
            <p>{{ managerText(person) }}</p>
          </div>
        } @else {
          <div class="oc-detail">
            <div class="oc-detail__code">
              <span class="ui-note">{{ copy().detailCode }}</span>
              <strong class="tabular-nums">{{ person.code }}</strong>
              <app-sf-button [content]="copy().copyCode" iconCss="e-icons e-copy" size="small" (clicked)="copyCode(person.code)" />
            </div>
            <p>{{ titleOf(person) }} · {{ deptOf(person) }}</p>
            <p>
              <span class="ui-note">{{ copy().affiliation }}</span>
              {{ affiliationOf(person) }}
            </p>
            <p>{{ managerText(person) }}</p>
          </div>
        }
      }
      <app-modal-actions
        footer
        [cancelLabel]="copy().close"
        [submitLabel]="profileView() ? copy().backDetail : copy().openProfile"
        (cancelled)="detailOpen.set(false)"
        (submitted)="onDetailSubmit()"
      />
    </app-modal>
  `,
  styleUrl: './org-chart-screen.css',
})
export class ShowcaseOrgChartScreen {
  private readonly theme = inject(ThemeService);
  private readonly notice = inject(ShellNotice);
  private readonly destroyRef = inject(DestroyRef);
  private readonly canvas = viewChild<ElementRef<HTMLElement>>('canvas');
  private readonly chart = viewChild(SfDiagramComponent);

  protected readonly productMark = environment.productMark;
  protected readonly productName = environment.productName;

  protected readonly people = signal<readonly OrgPerson[]>(ORG_PEOPLE);
  protected readonly orientation = signal<OrgOrientation>('TopToBottom');
  protected readonly alignment = signal<OrgAlignment>('vertical-left');
  protected readonly density = signal<OrgDensity>('full');
  protected readonly expandable = signal(true);
  protected readonly hSpacing = signal(40);
  protected readonly vSpacing = signal(56);
  protected readonly draftQuery = signal('');
  protected readonly appliedQuery = signal('');
  protected readonly searchEmpty = signal(false);
  protected readonly position = signal('');
  protected readonly unitId = signal('');
  protected readonly selectedId = signal('p1');
  protected readonly zoom = signal(100);
  protected readonly detailOpen = signal(false);
  protected readonly detailId = signal('');
  protected readonly profileView = signal(false);
  /** Chart on screen when a search misses, so a failed lookup does not restore the full roster. */
  protected readonly heldPeople = signal<readonly OrgPerson[] | null>(null);

  protected readonly copy = computed(() => {
    localeSignal();
    return {
      kicker: t('orgChartKicker'),
      eyebrow: t('orgChartEyebrow'),
      title: t('orgChartTitle'),
      lead: t('orgChartLead'),
      searchLabel: t('orgChartSearchLabel'),
      searchPlaceholder: t('orgChartSearchPlaceholder'),
      search: t('orgChartSearch'),
      reset: t('orgChartReset'),
      searchEmpty: t('orgChartSearchEmpty'),
      filterPosition: t('orgChartFilterPosition'),
      filterUnit: t('orgChartFilterUnit'),
      filterAll: t('orgChartFilterAll'),
      direction: t('orgChartDirection'),
      align: t('orgChartAlign'),
      density: t('orgChartDensity'),
      spacing: t('orgChartSpacing'),
      spacingH: t('orgChartSpacingH'),
      spacingV: t('orgChartSpacingV'),
      expand: t('orgChartExpand'),
      expandLabel: t('orgChartExpandLabel'),
      relayout: t('orgChartRelayout'),
      addAssistant: t('orgChartAddAssistant'),
      restore: t('orgChartRestore'),
      zoomOut: t('orgChartZoomOut'),
      zoomIn: t('orgChartZoomIn'),
      fit: t('orgChartFit'),
      zoom: t('orgChartZoom'),
      focus: t('orgChartFocus'),
      detailCode: t('orgChartDetailCode'),
      copyCode: t('orgChartCopyCode'),
      affiliation: t('orgChartAffiliation'),
      openProfile: t('orgChartOpenProfile'),
      profileLead: t('orgChartProfileLead'),
      backDetail: t('orgChartBackDetail'),
      close: t('close'),
      openDetail: t('orgChartOpenDetail'),
    };
  });

  protected readonly toolsCopy = computed(() => {
    const copy = this.copy();
    return {
      searchLabel: copy.searchLabel,
      searchPlaceholder: copy.searchPlaceholder,
      search: copy.search,
      reset: copy.reset,
      filterPosition: copy.filterPosition,
      filterUnit: copy.filterUnit,
      filterAll: copy.filterAll,
    };
  });

  protected readonly zoomCopy = computed(() => {
    const copy = this.copy();
    return { zoom: copy.zoom, zoomOut: copy.zoomOut, zoomIn: copy.zoomIn, fit: copy.fit };
  });

  protected readonly panelCopy = computed(() => {
    const copy = this.copy();
    return {
      focus: copy.focus,
      openDetail: copy.openDetail,
      direction: copy.direction,
      align: copy.align,
      density: copy.density,
      spacing: copy.spacing,
      spacingH: copy.spacingH,
      spacingV: copy.spacingV,
      expand: copy.expand,
      expandLabel: copy.expandLabel,
      restore: copy.restore,
    };
  });

  protected readonly orientationItems = computed(() => {
    localeSignal();
    const labels: Record<OrgOrientation, string> = {
      TopToBottom: t('orgChartDirTB'),
      LeftToRight: t('orgChartDirLR'),
      BottomToTop: t('orgChartDirBT'),
      RightToLeft: t('orgChartDirRL'),
    };
    return ORG_ORIENTATIONS.map((id) => ({ id, label: labels[id] }));
  });
  protected readonly alignmentItems = computed(() => {
    localeSignal();
    const labels: Record<OrgAlignment, string> = {
      horizontal: t('orgChartAlignH'),
      'vertical-left': t('orgChartAlignVL'),
      'vertical-right': t('orgChartAlignVR'),
      alternate: t('orgChartAlignAlt'),
    };
    return ORG_ALIGNMENTS.map((id) => ({ id, label: labels[id] }));
  });
  protected readonly densityItems = computed(() => {
    localeSignal();
    const labels: Record<OrgDensity, string> = {
      full: t('orgChartDensityFull'),
      compact: t('orgChartDensityCompact'),
      minimal: t('orgChartDensityMinimal'),
    };
    return ORG_DENSITIES.map((id) => ({ id, label: labels[id] }));
  });

  protected readonly filteredPeople = computed(() =>
    visibleFromFilters(this.people(), { position: this.position(), unitId: this.unitId() }, localeSignal()),
  );
  protected readonly visiblePeople = computed(() => {
    const filtered = this.filteredPeople();
    if (this.searchEmpty()) return this.heldPeople() ?? filtered;
    const query = this.appliedQuery();
    if (!query.trim()) return filtered;
    return applyOrgSearch(this.people(), filtered, query, localeSignal()).people;
  });
  protected readonly selected = computed(
    () => this.visiblePeople().find((person) => person.id === this.selectedId()) ?? this.visiblePeople()[0] ?? this.people()[0]!,
  );
  protected readonly tone = computed(() => ORG_DEPTS[this.selected().dept].tone);
  protected readonly deptLabel = computed(() => orgDeptLabel(this.selected().dept, localeSignal()));
  protected readonly selectedTitle = computed(() => orgTitle(this.selected(), localeSignal()));
  protected readonly initials = computed(() => orgInitials(this.selected().name));
  protected readonly reports = computed(() => orgReports(this.visiblePeople(), this.selected().id));
  protected readonly reportsText = computed(() => t('orgChartReports').replace('{count}', String(this.reports())));
  protected readonly peopleCount = computed(() => t('orgChartPeopleCount').replace('{count}', String(this.visiblePeople().length)));
  protected readonly foundText = computed(() => {
    const matches = applyOrgSearch(this.people(), this.filteredPeople(), this.appliedQuery(), localeSignal()).matches;
    return t('orgChartSearchFound').replace('{count}', String(matches.length));
  });
  protected readonly statusText = computed(() => {
    if (this.searchEmpty()) return this.copy().searchEmpty;
    if (this.appliedQuery()) return this.foundText();
    return this.peopleCount();
  });
  protected readonly positionData = computed(() => {
    localeSignal();
    return [
      { id: '', text: t('orgChartFilterAll') },
      ...uniquePositions(this.people(), 'th').map((role) => {
        const person = this.people().find((item) => item.role === role);
        return { id: role, text: person ? orgTitle(person, localeSignal()) : role };
      }),
    ];
  });
  protected readonly unitTree = computed(() => orgUnitTree(ORG_UNITS, localeSignal()));
  protected readonly unitValue = computed(() => (this.unitId() ? [this.unitId()] : []));
  protected readonly detailPerson = computed(() => this.people().find((person) => person.id === this.detailId()));
  protected readonly detailTitle = computed(() => {
    localeSignal();
    return this.profileView() ? t('orgChartProfileTitle') : t('orgChartDetailTitle');
  });

  protected readonly structure = computed(() => {
    const people = this.visiblePeople();
    const density = this.density();
    const dark = this.theme.isDark();
    const locale = localeSignal();
    const copy: OrgCardCopy = {
      titleOf: (person) => orgTitle(person, locale),
      deptOf: (dept) => orgDeptLabel(dept, locale),
      reportsTitle: t('orgChartReportsTitle'),
    };
    return untracked(() => ({
      nodes: buildOrgNodes(people, density, this.orientation(), this.expandable(), dark, copy),
      connectors: buildOrgConnectors(people, dark),
    }));
  });

  protected readonly chartOptions = computed<Partial<DiagramModel>>(() => {
    this.structure();
    return untracked(() => ({
      tool: DiagramTools.ZoomPan,
      scrollSettings: { minZoom: 0.2, maxZoom: 2 },
      layout: {
        type: 'OrganizationalChart',
        orientation: this.orientation(),
        horizontalSpacing: this.hSpacing(),
        verticalSpacing: this.vSpacing(),
        margin: { top: 24, left: 24, right: 24, bottom: 24 },
        enableAnimation: !isMotionReduced(),
        getLayoutInfo: (_node: unknown, tree: Parameters<typeof applyOrgLayout>[0]) =>
          applyOrgLayout(tree, this.visiblePeople(), this.alignment()),
      },
    }));
  });

  private iconBefore: { id: string; expanded: boolean } | undefined;
  private ready = false;
  private lastOrientation: OrgOrientation = 'TopToBottom';
  private marksFrame = 0;
  private assistantCount = 0;

  constructor() {
    effect(() => {
      this.orientation();
      this.hSpacing();
      this.vSpacing();
      this.alignment();
      untracked(() => this.relayout(false));
    });
    effect(() => {
      this.expandable();
      untracked(() => this.relayout(false));
    });
    effect(() => {
      this.appliedQuery();
      this.selectedId();
      this.structure();
      untracked(() => this.scheduleMarks());
    });
    effect(() => {
      const host = this.canvas()?.nativeElement;
      if (!host) return;
      const observer = new MutationObserver(() => this.scheduleMarks());
      observer.observe(host, { childList: true, subtree: true });
      const remember = (event: Event) => this.rememberIcon(event);
      const toggle = (event: Event) => {
        this.toggleIcon(event);
        this.selectCard(event);
      };
      const keys = (event: KeyboardEvent) => this.onCardKey(event);
      host.addEventListener('mousedown', remember, true);
      host.addEventListener('click', toggle, true);
      host.addEventListener('keydown', keys, true);
      this.destroyRef.onDestroy(() => {
        observer.disconnect();
        host.removeEventListener('mousedown', remember, true);
        host.removeEventListener('click', toggle, true);
        host.removeEventListener('keydown', keys, true);
      });
    });
    this.destroyRef.onDestroy(() => cancelAnimationFrame(this.marksFrame));
  }

  protected titleOf(person: OrgPerson): string {
    return orgTitle(person, localeSignal());
  }

  protected deptOf(person: OrgPerson): string {
    return orgDeptLabel(person.dept, localeSignal());
  }

  protected affiliationOf(person: OrgPerson): string {
    return orgAffiliation(person.unitId, localeSignal());
  }

  protected managerText(person: OrgPerson): string {
    const manager = person.parentId ? this.people().find((item) => item.id === person.parentId) : undefined;
    return manager ? `${t('orgChartManager')}: ${manager.name}` : t('orgChartNoManager');
  }

  protected onSearchSubmit(event: Event): void {
    event.preventDefault();
    this.runSearch();
  }

  protected runSearch(): void {
    const query = this.draftQuery().trim();
    if (!query) {
      this.appliedQuery.set('');
      this.searchEmpty.set(false);
      this.heldPeople.set(null);
      return;
    }
    const displayed = this.visiblePeople();
    const outcome = applyOrgSearch(this.people(), this.filteredPeople(), query, localeSignal());
    this.appliedQuery.set(query);
    this.searchEmpty.set(outcome.empty);
    this.heldPeople.set(outcome.empty ? displayed : null);
    const first = outcome.matches[0];
    if (first) {
      this.selectedId.set(first.id);
      queueMicrotask(() => this.focusPerson(first.id));
    }
  }

  protected resetSearch(): void {
    this.draftQuery.set('');
    this.appliedQuery.set('');
    this.searchEmpty.set(false);
    this.heldPeople.set(null);
    this.position.set('');
    this.unitId.set('');
  }

  protected onPosition(value: string): void {
    this.position.set(value);
    this.searchEmpty.set(false);
    this.heldPeople.set(null);
    this.appliedQuery.set('');
  }

  protected onUnit(ids: string[]): void {
    this.unitId.set(ids[0] ?? '');
    this.searchEmpty.set(false);
    this.heldPeople.set(null);
    this.appliedQuery.set('');
  }

  protected onReady(): void {
    this.ready = true;
    this.lastOrientation = this.orientation();
    setTimeout(() => this.initialView(), 60);
  }

  /** Fit the whole chart, but never smaller than a size where the cards stay readable. */
  private initialView(): void {
    this.fit();
    if (this.zoom() >= 50) return;
    this.setZoom(50);
    this.focusPerson(this.selectedId());
  }

  protected onZoomChange(factor: number): void {
    const next = Math.round(factor * 100);
    if (next !== this.zoom()) this.zoom.set(next);
  }

  protected onZoomSlide(value: number | number[]): void {
    const target = sliderNumber(value);
    if (target !== undefined) this.setZoom(target);
  }

  protected stepZoom(delta: number): void {
    this.setZoom(this.zoom() + delta);
  }

  protected onSpacing(axis: 'h' | 'v', value: number | number[]): void {
    const next = sliderNumber(value);
    if (next === undefined) return;
    (axis === 'h' ? this.hSpacing : this.vSpacing).set(next);
  }

  private selectCard(event: Event): void {
    const card = (event.target as HTMLElement | null)?.closest<HTMLElement>('.oc-card');
    const id = card?.dataset['id'];
    if (!id) return;
    this.selectedId.set(id);
    this.openDetail(id);
  }

  private onCardKey(event: KeyboardEvent): void {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const card = (event.target as HTMLElement | null)?.closest<HTMLElement>('.oc-card');
    const id = card?.dataset['id'];
    if (!id) return;
    event.preventDefault();
    this.selectedId.set(id);
    this.openDetail(id);
  }

  protected openDetail(id: string): void {
    this.detailId.set(id);
    this.profileView.set(false);
    this.detailOpen.set(true);
  }

  protected onDetailSubmit(): void {
    this.profileView.update((open) => !open);
  }

  protected async copyCode(code: string): Promise<void> {
    if (await copyText(code)) this.notice.success(t('orgChartCopied').replace('{code}', code));
    else this.notice.warning(t('orgChartCopyFail'));
  }

  /** Note whether the diagram already toggled the node on mouse-down, so a click never toggles twice. */
  private rememberIcon(event: Event): void {
    const id = iconNodeId(event.target);
    const node = id ? this.diagram()?.nodes.find((item) => item.id === id) : undefined;
    this.iconBefore = node ? { id: node.id ?? '', expanded: node.isExpanded !== false } : undefined;
  }

  private toggleIcon(event: Event): void {
    const id = iconNodeId(event.target);
    const before = this.iconBefore;
    this.iconBefore = undefined;
    const diagram = this.diagram();
    const node = id ? diagram?.nodes.find((item) => item.id === id) : undefined;
    if (!diagram || !node || !before || before.id !== id) return;
    if ((node.isExpanded !== false) !== before.expanded) return;
    node.isExpanded = !before.expanded;
    diagram.dataBind();
  }

  protected fit(): void {
    const diagram = this.diagram();
    if (!diagram) return;
    const bounds = this.contentBounds(diagram);
    if (!bounds) return;
    diagram.fitToPage({
      mode: 'Page',
      region: 'CustomBounds',
      customBounds: bounds as never,
      margin: { left: 24, right: 24, top: 24, bottom: 24 },
      canZoomOut: true,
    });
    diagram.bringToCenter(bounds as never);
    this.zoom.set(Math.round((diagram.scrollSettings.currentZoom ?? 1) * 100));
  }

  protected focusSelected(): void {
    this.focusPerson(this.selectedId());
  }

  protected relayout(refit: boolean): void {
    const diagram = this.diagram();
    if (!diagram || !this.ready || !diagram.layout) return;
    const orientation = this.orientation();
    const turned = orientation !== this.lastOrientation;
    this.lastOrientation = orientation;
    diagram.layout.orientation = orientation;
    diagram.layout.horizontalSpacing = this.hSpacing();
    diagram.layout.verticalSpacing = this.vSpacing();
    this.syncIcons(diagram);
    diagram.dataBind();
    diagram.doLayout();
    if (refit || turned) setTimeout(() => this.fit(), 520);
  }

  protected addAssistant(): void {
    const person = nextAssistant(this.selected(), this.assistantCount);
    this.assistantCount += 1;
    this.people.update((list) => [...list, person]);
    this.selectedId.set(person.id);
  }

  protected reset(): void {
    this.assistantCount = 0;
    this.resetSearch();
    this.selectedId.set('p1');
    this.people.set(ORG_PEOPLE);
    this.detailOpen.set(false);
  }

  private diagram(): DiagramComponent | undefined {
    return this.chart()?.instance();
  }

  private contentBounds(diagram: DiagramComponent): { x: number; y: number; width: number; height: number } | undefined {
    let left = Infinity;
    let top = Infinity;
    let right = -Infinity;
    let bottom = -Infinity;
    for (const model of diagram.nodes) {
      const node = diagram.getObject(model.id ?? '') as
        | { visible?: boolean; wrapper?: { bounds: { x: number; y: number; width: number; height: number } } }
        | undefined;
      if (!node?.wrapper || node.visible === false) continue;
      const { x, y, width, height } = node.wrapper.bounds;
      left = Math.min(left, x);
      top = Math.min(top, y);
      right = Math.max(right, x + width);
      bottom = Math.max(bottom, y + height);
    }
    if (!Number.isFinite(left)) return undefined;
    return { x: left, y: top, width: right - left, height: bottom - top };
  }

  private setZoom(percent: number): void {
    const diagram = this.diagram();
    if (!diagram) return;
    const target = clampZoom(percent) / 100;
    const current = diagram.scrollSettings.currentZoom ?? 1;
    if (Math.abs(target - current) < 0.001) return;
    diagram.zoom(target / current);
    this.zoom.set(Math.round(target * 100));
  }

  private syncIcons(diagram: DiagramComponent): void {
    const dark = this.theme.isDark();
    const orientation = this.orientation();
    const expandable = this.expandable();
    for (const node of diagram.nodes) {
      if (!node.expandIcon || !node.collapseIcon) continue;
      if (!expandable) node.isExpanded = true;
      node.expandIcon = orgIcon('Plus', orientation, expandable, dark);
      node.collapseIcon = orgIcon('Minus', orientation, expandable, dark);
    }
  }

  private focusPerson(id: string): void {
    const diagram = this.diagram();
    const node = diagram?.getObject(id) as { wrapper?: { bounds: never } } | undefined;
    if (!diagram || !node?.wrapper) return;
    diagram.bringToCenter(node.wrapper.bounds);
  }

  private scheduleMarks(): void {
    cancelAnimationFrame(this.marksFrame);
    this.marksFrame = requestAnimationFrame(() => this.applyMarks());
  }

  private applyMarks(): void {
    const host = this.canvas()?.nativeElement;
    if (!host) return;
    const text = this.searchEmpty() ? '' : this.appliedQuery().trim().toLowerCase();
    const selected = this.selectedId();
    host.querySelectorAll<HTMLElement>('.oc-card').forEach((card) => {
      const hit = !!text && (card.dataset['search'] ?? '').includes(text);
      card.classList.toggle('is-hit', hit);
      card.classList.toggle('is-dim', !!text && !hit);
      card.classList.toggle('is-selected', card.dataset['id'] === selected);
    });
  }
}
