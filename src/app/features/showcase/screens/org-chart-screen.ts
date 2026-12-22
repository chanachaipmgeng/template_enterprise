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
import { ThemeService } from '../../../core/theme.service';
import { LiquidIndicatorDirective } from '../../../shared/motion/liquid-indicator.directive';
import { SfButtonComponent } from '../../../shared/sf/sf-button/sf-button';
import { SfDiagramComponent } from '../../../shared/sf/sf-diagram/sf-diagram';
import { SF_DIAGRAM_ORG_PROVIDERS } from '../../../shared/sf/sf-diagram/sf-diagram.providers';
import { SfSliderComponent } from '../../../shared/sf/sf-slider/sf-slider';
import { SfSwitchComponent } from '../../../shared/sf/sf-switch/sf-switch';
import { SfTextboxComponent } from '../../../shared/sf/sf-textbox/sf-textbox';
import { SectionCardComponent } from '../../../shared/ui/section-card/section-card';
import {
  ORG_ALIGNMENTS,
  ORG_DENSITIES,
  ORG_DEPTS,
  ORG_ORIENTATIONS,
  ORG_PEOPLE,
  buildOrgConnectors,
  buildOrgNodes,
  orgIcon,
  orgInitials,
  orgReports,
  type OrgAlignment,
  type OrgDensity,
  type OrgOrientation,
  type OrgPerson,
} from '../org-chart.data';

interface LayoutTree {
  orientation?: 'Horizontal' | 'Vertical';
  type?: 'Left' | 'Right' | 'Alternate' | 'Center';
  children?: string[];
  assistants?: string[];
  hasSubTree?: boolean;
  level?: number;
}

/** The diagram draws each expand/collapse icon as `<nodeId>_icon_content_rect`. */
function iconNodeId(target: EventTarget | null): string | undefined {
  const id = (target as Element | null)?.id ?? '';
  return id.endsWith('_icon_content_rect') ? id.slice(0, -'_icon_content_rect'.length) : undefined;
}

const ASSISTANT_NAMES = [
  'ธนภัทร ศิริพงษ์',
  'ชุติมา วัฒนากุล',
  'พีรพัฒน์ ไชยวงศ์',
  'อัจฉรา พุ่มพวง',
  'กฤษณะ ปาลวัฒน์',
];

@Component({
  selector: 'app-showcase-orgchart-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [...SF_DIAGRAM_ORG_PROVIDERS],
  imports: [
    SectionCardComponent,
    SfDiagramComponent,
    SfButtonComponent,
    SfTextboxComponent,
    SfSliderComponent,
    SfSwitchComponent,
    LiquidIndicatorDirective,
  ],
  template: `
    <app-section-card
      title="ผังองค์กร"
      subtitle="ค้นหา จัดทิศทาง และยุบขยายสายงานได้ในหน้าเดียว"
      [badge]="people().length + ' คน'"
      badgeTone="info"
    >
      <div class="oc">
        <div class="oc-toolbar">
          <div class="oc-search">
            <app-sf-textbox
              [value]="query()"
              placeholder="ค้นหาชื่อ ตำแหน่ง หรือฝ่าย"
              prependIcon="e-icons e-search"
              [showClearButton]="true"
              (valueChange)="query.set($event)"
            />
            @if (query().trim()) {
              <span class="oc-count" [class.is-empty]="!matches().length">
                {{ matches().length ? 'พบ ' + matches().length + ' คน' : 'ไม่พบ' }}
              </span>
            }
          </div>
          <div class="oc-actions">
            <app-sf-button content="จัดเรียงใหม่" iconCss="e-icons e-refresh" (clicked)="relayout(true)" />
            <app-sf-button content="เพิ่มผู้ช่วย" iconCss="e-icons e-plus" variant="primary" (clicked)="addAssistant()" />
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
            <div class="oc-zoom" role="group" aria-label="ซูม">
              <button type="button" class="oc-zoom__step" aria-label="ซูมออก" (click)="stepZoom(-10)">−</button>
              <app-sf-slider
                class="oc-zoom__slider"
                [value]="zoom()"
                [min]="20"
                [max]="200"
                [step]="5"
                (valueChange)="onZoomSlide($event)"
              />
              <button type="button" class="oc-zoom__step" aria-label="ซูมเข้า" (click)="stepZoom(10)">+</button>
              <span class="oc-zoom__value">{{ zoom() }}%</span>
              <button type="button" class="oc-zoom__fit" (click)="fit()">พอดีหน้าจอ</button>
            </div>
          </div>

          <aside class="oc-panel">
            <section class="oc-pick">
              <div class="oc-pick__row">
                <span class="oc-pick__avatar" [style.--tone]="tone()">{{ initials() }}</span>
                <div class="oc-pick__text">
                  <strong>{{ selected().name }}</strong>
                  <small>{{ selected().role }}</small>
                </div>
              </div>
              <div class="oc-pick__meta">
                <span class="oc-pick__chip" [style.--tone]="tone()">{{ deptLabel() }}</span>
                <span>ทีมตรง {{ reports() }} คน</span>
              </div>
              <button type="button" class="oc-pick__go" (click)="focusSelected()">เลื่อนไปที่คนนี้</button>
            </section>

            <section class="oc-group">
              <h4>ทิศทาง</h4>
              <div class="oc-seg oc-seg--grid" role="radiogroup" aria-label="ทิศทางผัง" appLiquidIndicator=".is-active">
                @for (item of orientations; track item.id) {
                  <button
                    type="button"
                    role="radio"
                    class="oc-seg__btn"
                    [class.is-active]="orientation() === item.id"
                    [attr.aria-checked]="orientation() === item.id"
                    (click)="orientation.set(item.id)"
                  >
                    {{ item.label }}
                  </button>
                }
              </div>
            </section>

            <section class="oc-group">
              <h4>การวางทีมย่อย</h4>
              <div class="oc-seg oc-seg--grid" role="radiogroup" aria-label="การวางทีมย่อย" appLiquidIndicator=".is-active">
                @for (item of alignments; track item.id) {
                  <button
                    type="button"
                    role="radio"
                    class="oc-seg__btn"
                    [class.is-active]="alignment() === item.id"
                    [attr.aria-checked]="alignment() === item.id"
                    (click)="alignment.set(item.id)"
                  >
                    {{ item.label }}
                  </button>
                }
              </div>
            </section>

            <section class="oc-group">
              <h4>รูปแบบการ์ด</h4>
              <div class="oc-seg" role="radiogroup" aria-label="รูปแบบการ์ด" appLiquidIndicator=".is-active">
                @for (item of densities; track item.id) {
                  <button
                    type="button"
                    role="radio"
                    class="oc-seg__btn"
                    [class.is-active]="density() === item.id"
                    [attr.aria-checked]="density() === item.id"
                    (click)="density.set(item.id)"
                  >
                    {{ item.label }}
                  </button>
                }
              </div>
            </section>

            <section class="oc-group">
              <h4>ระยะห่าง</h4>
              <div class="oc-range">
                <span>แนวนอน</span>
                <app-sf-slider [value]="hSpacing()" [min]="10" [max]="120" [step]="5" (valueChange)="onSpacing('h', $event)" />
                <em>{{ hSpacing() }}</em>
              </div>
              <div class="oc-range">
                <span>แนวตั้ง</span>
                <app-sf-slider [value]="vSpacing()" [min]="20" [max]="140" [step]="5" (valueChange)="onSpacing('v', $event)" />
                <em>{{ vSpacing() }}</em>
              </div>
            </section>

            <section class="oc-group oc-group--row">
              <span>ยุบ/ขยายสายงานได้</span>
              <app-sf-switch [checked]="expandable()" ariaLabel="ยุบหรือขยายสายงาน" (checkedChange)="expandable.set($event)" />
            </section>

            <button type="button" class="oc-reset" (click)="reset()">คืนค่าผังตัวอย่าง</button>
          </aside>
        </div>
      </div>
    </app-section-card>
  `,
  styles: `
    app-showcase-orgchart-screen { display: block; min-width: 0; }
    .oc { container-type: inline-size; display: grid; gap: var(--space-3); min-width: 0; }
    .oc-toolbar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2-5); }
    .oc-search { display: flex; align-items: center; gap: var(--space-2-5); flex: 1 1 260px; max-width: 420px; }
    .oc-search app-sf-textbox { flex: 1; min-width: 0; }
    .oc-count { font-size: var(--text-sm); font-weight: 600; color: var(--primary-bright); white-space: nowrap; }
    .oc-count.is-empty { color: var(--coral); }
    .oc-actions { display: flex; gap: var(--space-2); }

    .oc-stage { display: grid; grid-template-columns: minmax(0, 1fr) 268px; gap: var(--space-3); align-items: start; }
    @container (max-width: 860px) {
      .oc-stage { grid-template-columns: minmax(0, 1fr); }
    }

    .oc-canvas {
      position: relative;
      height: 640px;
      min-width: 0;
      overflow: hidden;
      border-radius: var(--radius-lg);
      border: 1px solid var(--line);
      background:
        radial-gradient(circle at 1px 1px, color-mix(in srgb, var(--ink) 14%, transparent) 1px, transparent 0) 0 0 / 22px 22px,
        radial-gradient(120% 90% at 20% 0%, color-mix(in srgb, var(--primary) 9%, transparent), transparent 60%),
        color-mix(in srgb, var(--surface) 70%, var(--paper));
      cursor: grab;
    }
    .oc-canvas:active { cursor: grabbing; }
    .oc-canvas .e-diagram,
    .oc-canvas .e-diagram > svg,
    .oc-canvas .e-diagram [id$='_backgroundLayerSvg'],
    .oc-canvas .e-diagram [id$='_backgroundImageLayer'],
    .oc-canvas .e-diagram [id$='_gridline_svg'] { background: transparent !important; }
    .oc-canvas app-sf-diagram { animation: ocCanvasIn calc(var(--ui-dur) * 3.5) var(--ui-ease) both; }
    @keyframes ocCanvasIn {
      from { opacity: 0; transform: scale(0.97); }
      to { opacity: 1; transform: none; }
    }

    .oc-zoom {
      position: absolute;
      white-space: nowrap;
      width: max-content;
      left: 14px;
      bottom: 14px;
      display: flex;
      align-items: center;
      gap: var(--space-2);
      padding: var(--space-1-5) var(--space-2) var(--space-1-5) var(--space-1-5);
      border-radius: var(--radius-xl);
      border: 1px solid var(--line);
      background: color-mix(in srgb, var(--surface) 82%, transparent);
      backdrop-filter: blur(14px);
      box-shadow: 0 12px 28px -14px color-mix(in srgb, var(--scrim) 55%, transparent);
    }
    .oc-zoom .oc-zoom__slider { display: block; flex: none; width: 120px; height: 28px; }
    .oc-zoom .oc-zoom__slider .e-slider-container { height: 28px; min-height: 0; margin: 0; padding: 0; }
    .oc-zoom__step {
      width: 28px;
      height: 28px;
      border: 0;
      border-radius: 50%;
      background: color-mix(in srgb, var(--primary) 14%, transparent);
      color: var(--ink);
      font: inherit;
      font-size: var(--text-lg);
      line-height: 1;
      cursor: pointer;
    }
    .oc-zoom__step:hover { background: color-mix(in srgb, var(--primary) 28%, transparent); }
    .oc-zoom__value { min-width: 38px; font-size: var(--text-sm); font-weight: 700; text-align: center; font-variant-numeric: tabular-nums; }
    .oc-zoom__fit {
      flex: none;
      white-space: nowrap;
      min-height: 0;
      height: 30px;
      border: 0;
      border-radius: var(--radius-pill);
      padding: 0 var(--space-3-5);
      background: var(--primary);
      color: var(--on-primary);
      font: inherit;
      font-size: var(--text-sm);
      font-weight: 600;
      cursor: pointer;
    }
    .oc-zoom__fit:hover { background: var(--primary-hover); }

    .oc-panel { display: grid; gap: var(--space-3-5); min-width: 0; }
    .oc-group { display: grid; gap: var(--space-2); }
    .oc-group h4 { margin: 0; font-size: var(--text-sm); font-weight: 700; letter-spacing: var(--tracking-label); opacity: 0.7; }
    .oc-group--row { grid-auto-flow: column; justify-content: space-between; align-items: center; font-size: var(--text-sm); }

    .oc-pick {
      display: grid;
      gap: var(--space-2-5);
      padding: var(--space-3);
      border-radius: var(--radius-lg);
      border: 1px solid var(--line);
      background: color-mix(in srgb, var(--primary) 7%, var(--surface));
    }
    .oc-pick__row { display: flex; align-items: center; gap: var(--space-2-5); min-width: 0; }
    .oc-pick__avatar {
      flex: none;
      width: 42px;
      height: 42px;
      border-radius: 50%;
      display: grid;
      place-items: center;
      font-weight: 700;
      color: var(--on-primary);
      background: linear-gradient(135deg, var(--tone), color-mix(in srgb, var(--tone) 55%, var(--brand-glow)));
      box-shadow: 0 0 0 3px color-mix(in srgb, var(--tone) 22%, transparent);
    }
    .oc-pick__text { display: grid; min-width: 0; }
    .oc-pick__text strong { font-size: var(--text-md); }
    .oc-pick__text small { font-size: var(--text-sm); opacity: 0.7; }
    .oc-pick__meta { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); font-size: var(--text-sm); }
    .oc-pick__chip {
      padding: var(--space-0-5) var(--space-2-5);
      border-radius: var(--radius-pill);
      font-weight: 600;
      color: var(--tone);
      background: color-mix(in srgb, var(--tone) 16%, transparent);
    }
    .oc-pick__go {
      border: 1px solid var(--line);
      border-radius: var(--radius-sm);
      padding: var(--space-2) var(--space-2-5);
      background: transparent;
      color: inherit;
      font: inherit;
      font-size: var(--text-sm);
      cursor: pointer;
    }
    .oc-pick__go:hover { border-color: var(--primary-bright); }

    .oc-seg {
      position: relative;
      display: grid;
      grid-auto-flow: column;
      grid-auto-columns: 1fr;
      gap: var(--space-1);
      padding: var(--space-1);
      border-radius: var(--radius-md);
      border: 1px solid var(--line);
      background: color-mix(in srgb, var(--ink) 4%, transparent);
    }
    .oc-seg--grid { grid-auto-flow: row; grid-template-columns: 1fr 1fr; }
    .oc-seg__btn {
      position: relative;
      z-index: 1;
      border: 0;
      border-radius: var(--radius-sm);
      padding: var(--space-2) var(--space-1-5);
      background: transparent;
      color: inherit;
      font: inherit;
      font-size: var(--text-sm);
      cursor: pointer;
      opacity: 0.75;
      transition: opacity var(--ui-dur) var(--ui-ease);
    }
    .oc-seg__btn:hover { opacity: 1; }
    .oc-seg__btn.is-active { opacity: 1; font-weight: 700; }

    .oc-range { display: grid; grid-template-columns: 52px minmax(0, 1fr) 30px; align-items: center; gap: var(--space-2); font-size: var(--text-sm); }
    .oc-range em { font-style: normal; text-align: right; font-weight: 700; font-variant-numeric: tabular-nums; }
    .oc-reset {
      border: 0;
      background: transparent;
      color: var(--primary-bright);
      font: inherit;
      font-size: var(--text-sm);
      text-align: left;
      cursor: pointer;
      padding: 0;
    }
    .oc-reset:hover { text-decoration: underline; }

    /* Cards are HTML inside the diagram, so they take theme tokens from the page. */
    .oc-card {
      position: relative;
      box-sizing: border-box;
      display: flex;
      align-items: center;
      gap: var(--space-2-5);
      width: 100%;
      height: 100%;
      padding: 0 var(--space-3) 0 var(--space-3-5);
      overflow: hidden;
      border-radius: var(--radius-lg);
      border: 1px solid var(--line);
      background: color-mix(in srgb, var(--surface) 92%, var(--ink) 5%);
      color: var(--ink);
      font-family: inherit;
      box-shadow: 0 10px 24px -14px color-mix(in srgb, var(--scrim) 55%, transparent);
      transition: opacity var(--ui-dur) var(--ui-ease), filter var(--ui-dur) var(--ui-ease), box-shadow var(--ui-dur) var(--ui-ease), border-color var(--ui-dur) var(--ui-ease);
    }
    .oc-card::before {
      content: '';
      position: absolute;
      inset: 0 auto 0 0;
      width: 4px;
      background: var(--tone);
    }
    .oc-card:hover { border-color: color-mix(in srgb, var(--tone) 60%, var(--line)); box-shadow: 0 14px 30px -12px var(--tone); }
    .oc-card.is-assistant { border-style: dashed; }
    .oc-card__avatar {
      flex: none;
      width: 40px;
      height: 40px;
      border-radius: 50%;
      display: grid;
      place-items: center;
      font-size: var(--text-md);
      font-weight: 700;
      color: var(--on-primary);
      background: linear-gradient(135deg, var(--tone), color-mix(in srgb, var(--tone) 55%, var(--brand-glow)));
      box-shadow: 0 0 0 3px color-mix(in srgb, var(--tone) 22%, transparent);
    }
    .oc-card__text { display: grid; gap: var(--space-0-5); min-width: 0; text-align: left; }
    .oc-card__text strong,
    .oc-card__text small { display: block; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
    .oc-card__text strong { font-size: var(--text-sm); line-height: 1.25; font-weight: 700; }
    .oc-card__text small { font-size: var(--text-xs); line-height: 1.2; opacity: 0.68; }
    .oc-card__dept {
      justify-self: start;
      padding: 0 var(--space-2);
      border-radius: var(--radius-pill);
      font-size: var(--text-xs);
      line-height: 16px;
      font-weight: 600;
      color: var(--tone);
      background: color-mix(in srgb, var(--tone) 15%, transparent);
    }
    .oc-card__count {
      flex: none;
      margin-left: auto;
      min-width: 22px;
      height: 22px;
      padding: 0 var(--space-1-5);
      box-sizing: border-box;
      border-radius: var(--radius-pill);
      display: grid;
      place-items: center;
      font-size: var(--text-xs);
      font-weight: 700;
      color: var(--tone);
      background: color-mix(in srgb, var(--tone) 16%, transparent);
    }
    .oc-card--compact .oc-card__avatar { width: 32px; height: 32px; font-size: var(--text-sm); }
    .oc-card--minimal { gap: var(--space-2); padding: 0 var(--space-2) 0 var(--space-3); border-radius: var(--radius-md); }
    .oc-card--minimal .oc-card__avatar { width: 24px; height: 24px; font-size: var(--text-xs); box-shadow: none; }
    .oc-card--minimal .oc-card__text strong { font-size: var(--text-sm); }
    .oc-card.is-hit {
      border-color: var(--tone);
      box-shadow: 0 0 0 3px color-mix(in srgb, var(--tone) 38%, transparent), 0 14px 30px -10px var(--tone);
    }
    .oc-card.is-dim { opacity: 0.25; filter: saturate(0.3); }
    .oc-card.is-selected {
      border-color: var(--primary-bright);
      box-shadow: 0 0 0 2px var(--primary-bright), 0 14px 30px -10px var(--primary-bright);
    }

    @media (prefers-reduced-motion: reduce) {
      html:not([data-motion='full']) .oc-canvas app-sf-diagram { animation: none; }
      html:not([data-motion='full']) .oc-card { transition: none; }
    }
    html[data-motion='reduce'] .oc-canvas app-sf-diagram { animation: none; }
    html[data-motion='reduce'] .oc-card { transition: none; }
  `,
})
export class ShowcaseOrgChartScreen {
  private readonly theme = inject(ThemeService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly canvas = viewChild<ElementRef<HTMLElement>>('canvas');
  private readonly chart = viewChild(SfDiagramComponent);

  protected readonly orientations = ORG_ORIENTATIONS;
  protected readonly alignments = ORG_ALIGNMENTS;
  protected readonly densities = ORG_DENSITIES;

  protected readonly people = signal<readonly OrgPerson[]>(ORG_PEOPLE);
  protected readonly orientation = signal<OrgOrientation>('TopToBottom');
  protected readonly alignment = signal<OrgAlignment>('vertical-left');
  protected readonly density = signal<OrgDensity>('full');
  protected readonly expandable = signal(true);
  protected readonly hSpacing = signal(40);
  protected readonly vSpacing = signal(56);
  protected readonly query = signal('');
  protected readonly selectedId = signal('p1');
  protected readonly zoom = signal(100);

  protected readonly selected = computed(
    () => this.people().find((person) => person.id === this.selectedId()) ?? this.people()[0]!,
  );
  protected readonly tone = computed(() => ORG_DEPTS[this.selected().dept].tone);
  protected readonly deptLabel = computed(() => ORG_DEPTS[this.selected().dept].label);
  protected readonly initials = computed(() => orgInitials(this.selected().name));
  protected readonly reports = computed(() => orgReports(this.people(), this.selected().id));
  protected readonly matches = computed(() => {
    const text = this.query().trim().toLowerCase();
    if (!text) return [];
    return this.people().filter((person) =>
      `${person.name} ${person.role} ${ORG_DEPTS[person.dept].label}`.toLowerCase().includes(text),
    );
  });

  /** Rebuilt only when the data, card style or theme changes. Orientation and spacing move the live diagram. */
  protected readonly structure = computed(() => {
    const people = this.people();
    const density = this.density();
    const dark = this.theme.isDark();
    return untracked(() => ({
      nodes: buildOrgNodes(people, density, this.orientation(), this.expandable(), dark),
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
        enableAnimation: true,
        getLayoutInfo: (_node: unknown, tree: LayoutTree) => this.layoutInfo(tree),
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
      this.query();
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
      host.addEventListener('mousedown', remember, true);
      host.addEventListener('click', toggle, true);
      this.destroyRef.onDestroy(() => {
        observer.disconnect();
        host.removeEventListener('mousedown', remember, true);
        host.removeEventListener('click', toggle, true);
      });
    });
    effect(() => {
      const first = this.matches()[0];
      if (first) untracked(() => this.focusPerson(first.id));
    });
    this.destroyRef.onDestroy(() => cancelAnimationFrame(this.marksFrame));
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
    const target = Array.isArray(value) ? value[0] : value;
    if (target !== undefined) this.setZoom(target);
  }

  protected stepZoom(delta: number): void {
    this.setZoom(this.zoom() + delta);
  }

  protected onSpacing(axis: 'h' | 'v', value: number | number[]): void {
    const next = Array.isArray(value) ? value[0] : value;
    if (next === undefined) return;
    (axis === 'h' ? this.hSpacing : this.vSpacing).set(next);
  }

  private selectCard(event: Event): void {
    const card = (event.target as HTMLElement | null)?.closest<HTMLElement>('.oc-card');
    const id = card?.dataset['id'];
    if (id) this.selectedId.set(id);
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
    // HTML nodes are missing from the diagram's own content bounds, so measure the cards directly.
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
    const boss = this.selected();
    const name = ASSISTANT_NAMES[this.assistantCount % ASSISTANT_NAMES.length]!;
    this.assistantCount += 1;
    const person: OrgPerson = {
      id: `a${this.assistantCount}`,
      name,
      role: `ผู้ช่วย${boss.role.split(' ')[0]}`,
      dept: boss.dept,
      parentId: boss.id,
      assistant: true,
    };
    this.people.update((list) => [...list, person]);
    this.selectedId.set(person.id);
  }

  protected reset(): void {
    this.assistantCount = 0;
    this.query.set('');
    this.selectedId.set('p1');
    this.people.set(ORG_PEOPLE);
  }

  private layoutInfo(tree: LayoutTree): void {
    const people = this.people();
    const kids = tree.children ?? [];
    const helpers = kids.filter((id) => people.find((person) => person.id === id)?.assistant);
    if (helpers.length) {
      tree.assistants = helpers;
      tree.children = kids.filter((id) => !helpers.includes(id));
    }
    if (tree.hasSubTree && (tree.level ?? 0) < 2) return;
    switch (this.alignment()) {
      case 'vertical-left':
        tree.orientation = 'Vertical';
        tree.type = 'Left';
        break;
      case 'vertical-right':
        tree.orientation = 'Vertical';
        tree.type = 'Right';
        break;
      case 'alternate':
        tree.orientation = 'Vertical';
        tree.type = 'Alternate';
        break;
      default:
        break;
    }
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
      const node = diagram.getObject(model.id ?? '') as { visible?: boolean; wrapper?: { bounds: { x: number; y: number; width: number; height: number } } } | undefined;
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
    const target = Math.min(200, Math.max(20, percent)) / 100;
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
    const text = this.query().trim().toLowerCase();
    const selected = this.selectedId();
    host.querySelectorAll<HTMLElement>('.oc-card').forEach((card) => {
      const hit = !!text && (card.dataset['search'] ?? '').includes(text);
      card.classList.toggle('is-hit', hit);
      card.classList.toggle('is-dim', !!text && !hit);
      card.classList.toggle('is-selected', card.dataset['id'] === selected);
    });
  }
}
