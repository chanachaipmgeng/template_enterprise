import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { localeSignal, t } from '../../../core/i18n';
import { isMotionReduced } from '../../../core/motion';
import { SfSkeletonComponent } from '../../sf/sf-skeleton/sf-skeleton';
import { headingLevel } from '../content-card/card-model';
import { ListGlyphComponent } from '../list/list-glyph';
import { toneVar } from '../tone';
import { SpotlightMarkerComponent } from './spotlight-marker';
import {
  counterText,
  indexOfId,
  keyToIndex,
  nextIndex,
  shouldAutoplay,
  type SpotlightItem,
  type SpotlightKind,
} from './spotlight-model';

let nextSpotlightId = 0;

/**
 * Two panels: a list of numbered, dated or categorised rows on the left and a large media card on the right that shows
 * the chosen row. Under the list a segmented progress bar has one segment per item. The active segment fills over
 * `autoplayMs` and, when it is full, the next item comes up (the last wraps to the first).
 *
 * Behaviour worth knowing:
 * - The list is a vertical tab list (roving tabindex, ArrowUp/ArrowDown/Home/End) and the media card is its tab panel,
 *   rebuilt per item so the rise animation replays. The cover is CSS gradients from the tone plus `ui-grain`, never an image.
 * - Autoplay stops for reduced motion (the in-app setting and the system one), when `autoplayMs` is 0 or with fewer
 *   than two items. It waits while the pointer is over the block, while keyboard focus is inside it, and while the block
 *   is off screen. A pause button (`aria-pressed`) lets people stop it for good; it only shows when autoplay can run.
 * - The counter announces itself (`aria-live="polite"`) only when autoplay is not running, so a tick never talks over
 *   a screen reader.
 * - `media="false"` drops the right panel: the chosen item opens as a short detail strip under the list (the compact variant).
 *
 * The page decides what the round arrow does: it only reports `ctaClicked`. `loading` shows placeholders and an empty
 * `items` shows `emptyLabel`.
 */
@Component({
  selector: 'app-spotlight',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ListGlyphComponent, SpotlightMarkerComponent, SfSkeletonComponent],
  host: {
    '[style.--spotlight-dur]': 'autoplayMs() + "ms"',
    '[attr.data-kind]': 'kind()',
  },
  template: `
    @if (loading()) {
      <div class="spot" [class.has-media]="media()" aria-busy="true">
        <span class="ui-visually-hidden" role="status">{{ copy().loading }}</span>
        <div class="spot-list ui-panel" aria-hidden="true">
          <app-sf-skeleton shape="Text" width="30%" height="12px" motion="none" />
          <app-sf-skeleton shape="Text" width="70%" height="28px" motion="none" />
          @for (n of placeholders; track n) {
            <div class="spot-skel-row">
              <app-sf-skeleton shape="Circle" width="32px" height="32px" motion="none" />
              <div class="spot-skel-text">
                <app-sf-skeleton shape="Text" width="55%" height="14px" motion="none" />
                <app-sf-skeleton shape="Text" width="85%" height="12px" motion="none" />
              </div>
            </div>
          }
        </div>
        @if (media()) {
          <div class="spot-stage spot-stage--skel" aria-hidden="true"></div>
        }
      </div>
    } @else if (items().length === 0) {
      <p class="spot-empty ui-panel ui-fade" role="status">{{ emptyLabel() || copy().empty }}</p>
    } @else {
      <div
        class="spot"
        [class.has-media]="media()"
        [class.is-auto]="canAutoplay()"
        [class.is-paused]="userPaused()"
        [class.is-away]="!inView()"
      >
        <section class="spot-list ui-panel" [attr.aria-label]="label() || heading() || eyebrow() || null">
          <header class="spot-head">
            <p class="ui-eyebrow">{{ eyebrow() }}</p>
            <span class="spot-counter tabular-nums" aria-atomic="true" [attr.aria-live]="playing() ? 'off' : 'polite'">{{ counter() }}</span>
          </header>
          @if (heading()) {
            <div class="spot-heading" role="heading" [attr.aria-level]="aria()">{{ heading() }}</div>
          }

          <div class="spot-tabs" #tabs role="tablist" aria-orientation="vertical" [attr.aria-label]="label() || heading() || eyebrow() || null">
            @for (item of items(); track item.id; let i = $index) {
              <button
                type="button"
                role="tab"
                class="spot-tab ui-btn-reset ui-motion ui-press ui-focus"
                [id]="tabId(i)"
                [attr.aria-selected]="i === index()"
                [attr.aria-controls]="panelId"
                [attr.tabindex]="i === index() ? 0 : -1"
                [class.is-active]="i === index()"
                (click)="pick(i)"
                (keydown)="onKey($event)"
              >
                <app-spotlight-marker [kind]="kind()" [item]="item" [index]="i" [active]="i === index()" />
                <span class="spot-tab__text">
                  @if (kind() === 'notices') {
                    <span class="spot-chips">
                      @if (item.category) {
                        <span class="ui-tag" [style.--tag-tone]="toneOf(item)">{{ item.category }}</span>
                      }
                      @if (item.pinned) {
                        <span class="ui-tag spot-pin" [style.--tag-tone]="toneOf(item)">
                          <app-list-glyph name="bookmark" [filled]="true" />{{ copy().pinned }}
                        </span>
                      }
                      @if (item.unread) {
                        <span class="spot-unread">
                          <span class="spot-dot" aria-hidden="true"></span>
                          <span class="ui-visually-hidden">{{ copy().unread }}</span>
                        </span>
                      }
                    </span>
                  }
                  <span class="spot-tab__title" [class.is-unread]="item.unread">{{ item.title }}</span>
                  <span class="spot-tab__summary truncate">{{ item.summary }}</span>
                </span>
                <span class="spot-tab__chev ui-motion" aria-hidden="true"><app-list-glyph name="chevron" /></span>
              </button>
            }
          </div>

          @if (!media() && current(); as cur) {
            <div class="spot-detail" role="tabpanel" [id]="panelId" [attr.aria-labelledby]="tabId(index())" [style.--sd-tone]="toneOf(cur)">
              @for (d of [cur]; track d.id) {
                <div class="spot-detail__body ui-rise">
                  <p class="spot-detail__caption">{{ d.caption }}</p>
                  <p class="spot-detail__title">{{ d.mediaTitle }}</p>
                  @if (d.meta?.length) {
                    <ul class="spot-meta">
                      @for (line of d.meta; track line) {
                        <li>{{ line }}</li>
                      }
                    </ul>
                  }
                  <button type="button" class="e-btn e-outline ui-press spot-detail__cta" (click)="ctaClicked.emit(d)">
                    {{ d.ctaLabel }}<app-list-glyph name="arrow" />
                  </button>
                </div>
              }
            </div>
          }

          @if (media()) {
            <div class="spot-progress">
              <div class="spot-segs" aria-hidden="true">
                @for (item of items(); track item.id; let i = $index) {
                  <span class="spot-seg" [class.is-done]="i < index()" [class.is-active]="i === index()">
                    <span class="spot-seg__fill" (animationend)="onFillEnd($event)"></span>
                  </span>
                }
              </div>
              @if (canAutoplay()) {
                <button
                  type="button"
                  class="spot-pause ui-btn-reset ui-motion ui-press ui-focus"
                  [attr.aria-pressed]="userPaused()"
                  [attr.aria-label]="copy().pause"
                  [attr.title]="copy().pause"
                  (click)="userPaused.set(!userPaused())"
                >
                  <app-list-glyph [name]="userPaused() ? 'play' : 'pause'" [filled]="true" />
                </button>
              }
            </div>
          }
        </section>

        @if (media() && current(); as cur) {
          <div class="spot-stage" role="tabpanel" [id]="panelId" [attr.aria-labelledby]="tabId(index())">
            <div class="spot-art" aria-hidden="true">
              @for (item of items(); track item.id; let i = $index) {
                <span class="spot-art__layer ui-motion" [attr.data-tone]="item.tone ?? 'primary'" [class.is-on]="i === index()"></span>
              }
              <span class="spot-art__shade"></span>
              <span class="ui-grain spot-art__grain"></span>
            </div>
            @for (m of [cur]; track m.id) {
              <div class="spot-body ui-rise">
                <span class="spot-badge">{{ m.badge }}</span>
                <div class="spot-foot">
                  <div class="spot-foot__text">
                    <p class="spot-caption">{{ m.caption }}</p>
                    <p class="spot-title">{{ m.mediaTitle }}</p>
                    @if (m.meta?.length) {
                      <ul class="spot-meta spot-meta--stage">
                        @for (line of m.meta; track line) {
                          <li>{{ line }}</li>
                        }
                      </ul>
                    }
                  </div>
                  <button
                    type="button"
                    class="spot-cta ui-btn-reset ui-motion ui-press ui-focus"
                    [attr.aria-label]="m.ctaLabel"
                    [attr.title]="m.ctaLabel"
                    (click)="ctaClicked.emit(m)"
                  >
                    <app-list-glyph name="arrow" />
                  </button>
                </div>
              </div>
            }
          </div>
        }
      </div>
    }
  `,
  styles: `
    :host { display: block; min-width: 0; container: spot / inline-size; }
    .spot { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); min-width: 0; }
    .spot.has-media { grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); }

    /* Left panel */
    .spot-list { --panel-pad: var(--space-5); display: flex; flex-direction: column; gap: var(--space-4); }
    .spot-head { display: flex; align-items: baseline; justify-content: space-between; gap: var(--space-3); }
    .spot-counter { color: var(--muted); font-size: var(--text-xs); font-weight: 600; letter-spacing: var(--tracking-label); }
    .spot-heading {
      margin-top: calc(var(--space-2) * -1);
      color: var(--ink);
      font-size: clamp(1.5rem, 1.15rem + 1.5vw, 2.1rem);
      font-weight: 700;
      letter-spacing: -0.03em;
      line-height: var(--leading-tight);
      overflow-wrap: anywhere;
    }
    .spot-tabs { display: grid; gap: var(--space-1); }
    .spot-tab {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr) auto;
      align-items: center;
      gap: var(--space-3);
      width: 100%;
      min-height: 44px;
      padding: var(--space-3);
      border: 1px solid transparent;
      border-radius: var(--radius-nested);
      color: var(--ink);
      text-align: start;
      cursor: pointer;
      transition-property: background-color, border-color, color, transform;
    }
    .spot-tab:hover { background: color-mix(in oklab, var(--primary) 6%, transparent); }
    .spot-tab.is-active { border-color: var(--border-glass); background: color-mix(in oklab, var(--primary) 12%, transparent); }
    .spot-tab__text { display: grid; gap: var(--space-0-5); min-width: 0; }
    .spot-tab__title { font-size: var(--text-md); font-weight: 500; line-height: var(--leading-snug); overflow-wrap: anywhere; }
    .spot-tab.is-active .spot-tab__title, .spot-tab__title.is-unread { font-weight: 700; }
    .spot-tab__summary { color: var(--muted); font-size: var(--text-sm); }
    .spot-tab__chev { display: inline-flex; color: var(--muted); font-size: var(--text-md); }
    .spot-tab.is-active .spot-tab__chev { color: var(--ink); transform: translateX(2px); }
    .spot-chips { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1) var(--space-1-5); }
    .spot-pin { gap: var(--space-0-5); }
    .spot-unread { display: inline-flex; align-items: center; }
    .spot-dot { width: 8px; height: 8px; border-radius: var(--radius-pill); background: var(--primary-bright); }

    /* Progress: one segment per item, the active one is wider and fills over --spotlight-dur. */
    .spot-progress { display: flex; align-items: center; gap: var(--space-3); margin-top: auto; padding-top: var(--space-1); }
    .spot-segs { display: flex; flex: 1 1 auto; gap: var(--space-1-5); min-width: 0; }
    .spot-seg {
      position: relative;
      flex: 1 1 0;
      min-width: 0;
      height: 4px;
      overflow: hidden;
      border-radius: var(--radius-pill);
      background: color-mix(in oklab, var(--ink) 14%, transparent);
      transition: flex-grow var(--ui-dur) var(--ui-ease);
    }
    .spot-seg.is-active { flex-grow: 2.4; }
    .spot-seg__fill {
      position: absolute;
      inset: 0;
      border-radius: inherit;
      background: var(--ink);
      transform: scaleX(0);
      transform-origin: left center;
      transition: transform var(--ui-dur) var(--ui-ease);
    }
    .spot-seg.is-done .spot-seg__fill, .spot-seg.is-active .spot-seg__fill { transform: scaleX(1); }
    .spot.is-auto .spot-seg.is-active .spot-seg__fill {
      transform: scaleX(0);
      animation: spot-fill var(--spotlight-dur, 6000ms) linear forwards;
      animation-play-state: var(--spot-state, running);
    }
    @keyframes spot-fill { from { transform: scaleX(0); } to { transform: scaleX(1); } }
    /* Hover, keyboard focus, an off-screen block and the pause button all freeze the fill where it is. */
    .spot.is-paused, .spot.is-away, .spot:hover, .spot:has(:focus-visible) { --spot-state: paused; }
    .spot-pause {
      display: grid;
      flex: none;
      place-items: center;
      width: 36px;
      height: 36px;
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-pill);
      background: color-mix(in oklab, var(--surface-glass) 88%, transparent);
      color: var(--ink);
      font-size: var(--text-md);
      cursor: pointer;
    }
    .spot-pause:hover, .spot-pause[aria-pressed='true'] { border-color: var(--primary); }

    /* Right panel: the media card. It is always dark, so white text reads on every theme. */
    .spot-stage {
      position: relative;
      isolation: isolate;
      display: grid;
      min-height: 24rem;
      overflow: hidden;
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-rail);
      background: color-mix(in srgb, var(--scrim) 62%, var(--brand-0));
      box-shadow: var(--shadow-floating);
      color: var(--on-primary);
    }
    .spot-stage--skel { background: color-mix(in oklab, var(--ink) 8%, transparent); box-shadow: none; }
    .spot-art { position: absolute; inset: 0; }
    .spot-art__layer {
      --sa: var(--brand-2);
      --sb: var(--ai-accent);
      --sc: var(--coral);
      position: absolute;
      inset: 0;
      opacity: 0;
      filter: saturate(1.5);
      background:
        radial-gradient(78% 86% at 20% 74%, color-mix(in srgb, var(--sa) 92%, transparent), transparent 72%),
        radial-gradient(70% 78% at 84% 24%, color-mix(in srgb, var(--sb) 88%, transparent), transparent 72%),
        radial-gradient(62% 64% at 58% 98%, color-mix(in srgb, var(--sc) 80%, transparent), transparent 74%);
    }
    .spot-art__layer.is-on { opacity: 1; }
    .spot-art__layer[data-tone='coral'] { --sa: var(--coral); --sb: var(--primary); --sc: var(--ai-accent); }
    .spot-art__layer[data-tone='violet'] { --sa: var(--violet); --sb: var(--primary-bright); --sc: var(--ai-accent); }
    .spot-art__layer[data-tone='teal'] { --sa: var(--teal); --sb: var(--brand-2); --sc: var(--primary-bright); }
    .spot-art__layer[data-tone='cyan'] { --sa: var(--cyan); --sb: var(--primary); --sc: var(--ai-accent); }
    .spot-art__layer[data-tone='amber'] { --sa: var(--amber); --sb: var(--coral); --sc: var(--primary); }
    .spot-art__layer[data-tone='good'] { --sa: var(--good); --sb: var(--teal); --sc: var(--brand-2); }
    .spot-art__layer[data-tone='bad'] { --sa: var(--bad); --sb: var(--coral); --sc: var(--ai-accent); }
    .spot-art__shade { position: absolute; inset: 0; background: linear-gradient(to top, color-mix(in srgb, var(--scrim) 62%, transparent), transparent 52%); }
    .spot-art__grain { --grain-opacity: 0.5; }
    .spot-body {
      position: relative;
      z-index: var(--z-base);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: var(--space-4);
      min-width: 0;
      padding: var(--space-5);
    }
    .spot-badge {
      align-self: flex-start;
      max-width: 100%;
      padding: var(--space-1) var(--space-3);
      border-radius: var(--radius-pill);
      background: color-mix(in srgb, var(--on-primary) 88%, transparent);
      color: var(--scrim);
      font-size: var(--text-xs);
      font-weight: 700;
      letter-spacing: var(--tracking-label);
      text-transform: uppercase;
      overflow-wrap: anywhere;
    }
    .spot-foot { display: flex; align-items: flex-end; justify-content: space-between; gap: var(--space-4); }
    .spot-foot__text { min-width: 0; }
    .spot-caption {
      margin: 0 0 var(--space-1);
      color: color-mix(in srgb, var(--on-primary) 80%, transparent);
      font-size: var(--text-xs);
      font-weight: 700;
      letter-spacing: var(--tracking-label);
      text-transform: uppercase;
    }
    .spot-title {
      margin: 0;
      font-size: clamp(1.4rem, 1.05rem + 1.4vw, 2.15rem);
      font-weight: 700;
      letter-spacing: -0.02em;
      line-height: var(--leading-tight);
      text-wrap: balance;
      overflow-wrap: anywhere;
    }
    .spot-meta { display: grid; gap: var(--space-0-5); margin: var(--space-2) 0 0; padding: 0; list-style: none; font-size: var(--text-sm); }
    .spot-meta--stage { color: color-mix(in srgb, var(--on-primary) 86%, transparent); }
    .spot-cta {
      display: grid;
      flex: none;
      place-items: center;
      width: 48px;
      height: 48px;
      border-radius: var(--radius-pill);
      background: var(--on-primary);
      color: var(--scrim);
      font-size: var(--text-xl);
      cursor: pointer;
      box-shadow: var(--shadow-card);
    }
    .spot-cta:hover { background: color-mix(in srgb, var(--on-primary) 86%, var(--primary-bright)); }

    /* Compact: the chosen item as a strip under the list. */
    .spot-detail {
      padding: var(--space-3) var(--space-4);
      border-inline-start: 3px solid var(--sd-tone, var(--primary-bright));
      border-radius: var(--radius-nested);
      background: color-mix(in oklab, var(--primary) 8%, transparent);
    }
    .spot-detail__body { display: grid; gap: var(--space-1); justify-items: start; }
    .spot-detail__caption { margin: 0; color: var(--muted); font-size: var(--text-xs); font-weight: 700; letter-spacing: var(--tracking-label); }
    .spot-detail__title { margin: 0; font-size: var(--text-lg); font-weight: 700; line-height: var(--leading-snug); }
    .spot-detail .spot-meta { margin: 0; color: var(--muted); }
    .spot-detail__cta { display: inline-flex; align-items: center; gap: var(--space-1-5); margin-top: var(--space-1-5); }

    /* Loading and empty */
    .spot-skel-row { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-3); }
    .spot-skel-text { display: grid; flex: 1 1 auto; gap: var(--space-1-5); min-width: 0; }
    .spot-empty { margin: 0; padding: var(--space-6) var(--space-3); color: var(--muted); font-size: var(--text-sm); text-align: center; }

    /* Narrow box (the block's own width, not the screen): stack with a short media strip on top. */
    @container spot (max-width: 44rem) {
      .spot.has-media { grid-template-columns: minmax(0, 1fr); }
      .spot-stage { order: -1; min-height: 12rem; border-radius: var(--radius-panel); }
      .spot-body { gap: var(--space-2); padding: var(--space-4); }
      .spot-title { font-size: clamp(1.15rem, 1rem + 1.2vw, 1.5rem); }
      .spot-meta--stage { display: flex; flex-wrap: wrap; gap: 0 var(--space-3); margin-top: var(--space-1); }
      .spot-list { --panel-pad: var(--space-4); }
    }
    @media (pointer: coarse) {
      .spot-tab { min-height: 48px; }
      .spot-pause { width: 44px; height: 44px; }
      .spot-cta { width: 48px; height: 48px; }
    }
  `,
})
export class SpotlightComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly tabsRef = viewChild<ElementRef<HTMLElement>>('tabs');
  private readonly uid = nextSpotlightId++;

  readonly items = input<readonly SpotlightItem[]>([]);
  /** Id of the chosen item. An empty or unknown id means the first item. */
  readonly active = model('');
  /** What the marker on each row shows. */
  readonly kind = input<SpotlightKind>('steps');
  readonly eyebrow = input('');
  readonly heading = input('');
  /** Heading level of `heading`, 1 to 6. */
  readonly level = input(2);
  /** Accessible name of the list. Falls back to the heading, then the eyebrow. */
  readonly label = input('');
  /** How long each item stays up, in milliseconds. 0 turns autoplay off. */
  readonly autoplayMs = input(6000);
  /** Draw the media card on the right. Off gives the compact list with a detail strip. */
  readonly media = input(true);
  readonly loading = input(false);
  /** Shown when `items` is empty. Falls back to the standard text. */
  readonly emptyLabel = input('');
  /** The round arrow on the media card (or the button of the detail strip) was pressed for this item. */
  readonly ctaClicked = output<SpotlightItem>();
  /** The person chose an item (click or keyboard). Autoplay changes `active` but does not report here, so a page can log choices without noise. */
  readonly picked = output<SpotlightItem>();

  protected readonly panelId = `spot-${this.uid}-panel`;
  protected readonly placeholders = [0, 1, 2];
  protected readonly userPaused = signal(false);
  private readonly reduced = signal(isMotionReduced());
  protected readonly inView = signal(true);

  protected readonly index = computed(() => {
    const items = this.items();
    if (items.length === 0) return -1;
    const found = indexOfId(items, this.active());
    return found < 0 ? 0 : found;
  });
  protected readonly current = computed(() => this.items()[this.index()] ?? null);
  protected readonly counter = computed(() => counterText(this.index(), this.items().length));
  protected readonly aria = computed(() => headingLevel(this.level()));

  /** Autoplay can run: this decides whether the pause button and the animated fill exist. */
  protected readonly canAutoplay = computed(() =>
    this.media() && shouldAutoplay({ reduced: this.reduced(), paused: false, intervalMs: this.autoplayMs(), count: this.items().length }),
  );
  /** Autoplay is advancing right now (not paused by the person). */
  protected readonly playing = computed(() => this.canAutoplay() && !this.userPaused());

  protected readonly copy = computed(() => (localeSignal(), {
    pause: t('spotPause'),
    unread: t('spotUnread'),
    pinned: t('spotPinned'),
    empty: t('spotEmpty'),
    loading: t('loading'),
  }));

  constructor() {
    const destroyRef = inject(DestroyRef);
    const refresh = (): void => this.reduced.set(isMotionReduced());
    const observer = typeof MutationObserver === 'function' ? new MutationObserver(refresh) : null;
    observer?.observe(document.documentElement, { attributes: true, attributeFilter: ['data-motion'] });
    const query = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
    query?.addEventListener('change', refresh);
    destroyRef.onDestroy(() => {
      observer?.disconnect();
      query?.removeEventListener('change', refresh);
    });

    afterNextRender(() => {
      if (typeof IntersectionObserver !== 'function') return;
      const io = new IntersectionObserver((entries) => this.inView.set(entries.some((entry) => entry.isIntersecting)));
      io.observe(this.host.nativeElement);
      destroyRef.onDestroy(() => io.disconnect());
    });
  }

  protected tabId(index: number): string {
    return `spot-${this.uid}-tab-${index}`;
  }

  protected toneOf(item: SpotlightItem): string {
    return toneVar(item.tone ?? 'primary');
  }

  protected select(index: number): boolean {
    const item = this.items()[index];
    if (!item || index === this.index()) return false;
    this.active.set(item.id);
    return true;
  }

  /** A choice made by the person: select it and report `picked`. */
  protected pick(index: number): void {
    if (this.select(index)) this.picked.emit(this.items()[index]);
  }

  /** Arrow keys, Home and End move the choice and keep focus on the chosen row. */
  protected onKey(event: KeyboardEvent): void {
    const target = keyToIndex(event.key, this.index(), this.items().length);
    if (target === null) return;
    event.preventDefault();
    this.pick(target);
    this.tabsRef()?.nativeElement.querySelectorAll<HTMLElement>('[role="tab"]')[target]?.focus();
  }

  /** The active segment is full: go to the next item. */
  protected onFillEnd(event: AnimationEvent): void {
    if (event.target !== event.currentTarget || !this.playing()) return;
    this.select(nextIndex(this.index(), this.items().length));
  }
}
