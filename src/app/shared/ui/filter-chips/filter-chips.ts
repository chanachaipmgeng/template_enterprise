import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  effect,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { MotionWrapperComponent } from '../../motion/motion-wrapper';

export interface FilterChipOption {
  id: string;
  label: string;
  count?: number | null;
  hint?: string;
}

@Component({
  selector: 'app-filter-chips',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MotionWrapperComponent],
  template: `
    <app-motion-wrapper variant="fade-up" [refreshKey]="value()">
    <div #track class="app-filter-chips" role="group" [class.is-nowrap]="nowrap()">
      <span
        class="chip-pill-indicator"
        aria-hidden="true"
        [class.is-visible]="pill().visible"
        [class.is-animated]="pill().ready"
        [style.transform]="'translate3d(' + pill().x + 'px, ' + pill().y + 'px, 0)'"
        [style.width.px]="pill().width"
        [style.height.px]="pill().height"
      ></span>
      @for (opt of options(); track opt.id) {
        <button
          type="button"
          class="chip-pill-btn"
          [class.is-active]="value() === opt.id"
          [attr.aria-pressed]="value() === opt.id"
          [attr.title]="opt.hint || null"
          (click)="select(opt.id)"
        >
          <span>{{ opt.label }}</span>
          @if (opt.count !== null && opt.count !== undefined) {
            <span class="tabular-nums">{{ opt.count }}</span>
          }
        </button>
      }
    </div>
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: inline-flex; max-width: 100%; min-width: 0; }
    .app-filter-chips {
      position: relative;
      display: inline-flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--space-0-5);
      padding: var(--space-1);
      border-radius: var(--radius-nested);
      background: var(--surface-track);
      border: 1px solid var(--border-glass);
      box-shadow: var(--shadow-card);
    }
    .app-filter-chips.is-nowrap { flex-wrap: nowrap; max-width: 100%; overflow-x: auto; }
    .chip-pill-indicator {
      position: absolute;
      top: 0;
      left: 0;
      z-index: 0;
      border-radius: var(--radius-pill);
      background: var(--primary);
      box-shadow: var(--shadow-pill);
      pointer-events: none;
      opacity: 0;
    }
    .chip-pill-indicator.is-visible { opacity: 1; }
    .chip-pill-indicator.is-animated {
      transition:
        transform calc(var(--ui-dur) * 1.8) var(--ease-nordic),
        width calc(var(--ui-dur) * 1.8) var(--ease-nordic),
        height calc(var(--ui-dur) * 1.2) var(--ease-nordic),
        opacity var(--ui-dur) ease;
    }
    .chip-pill-btn {
      position: relative;
      z-index: 1;
      display: inline-flex;
      align-items: center;
      gap: var(--space-1);
      padding: var(--space-1-5) var(--space-3);
      border: 0;
      border-radius: var(--radius-pill);
      background: transparent;
      color: var(--muted);
      font: inherit;
      font-size: var(--text-sm);
      font-weight: 600;
      cursor: pointer;
      transition:
        color calc(var(--ui-dur) * 1.2) var(--ease-nordic),
        transform var(--ui-dur) var(--ease-nordic);
    }
    .chip-pill-btn:hover:not(.is-active) { color: var(--ink); }
    .chip-pill-btn:active { transform: scale(0.97); transition-duration: var(--ui-dur-press); }
    .chip-pill-btn.is-active { color: var(--on-primary); }
  `,
})
export class FilterChipsComponent implements AfterViewInit, OnDestroy {
  readonly options = input<FilterChipOption[]>([]);
  readonly value = input('');
  readonly nowrap = input(false);
  readonly valueChange = output<string>();

  private readonly trackRef = viewChild<ElementRef<HTMLElement>>('track');
  protected readonly pill = signal({ x: 0, y: 0, width: 0, height: 0, visible: false, ready: false });
  private resizeObserver?: ResizeObserver;

  constructor() {
    effect(() => {
      this.options();
      this.value();
      this.scheduleSync(this.pill().ready);
    });
  }

  protected select(id: string): void {
    if (id === this.value()) return;
    this.valueChange.emit(id);
  }

  ngAfterViewInit(): void {
    this.scheduleSync(false);
    if (typeof ResizeObserver !== 'undefined' && this.trackRef()?.nativeElement) {
      this.resizeObserver = new ResizeObserver(() => this.scheduleSync(true));
      this.resizeObserver.observe(this.trackRef()!.nativeElement);
    }
  }

  ngOnDestroy(): void {
    this.resizeObserver?.disconnect();
  }

  private scheduleSync(animate: boolean): void {
    if (typeof requestAnimationFrame === 'undefined') return;
    requestAnimationFrame(() => {
      const track = this.trackRef()?.nativeElement;
      if (!track) return;
      const active = track.querySelector<HTMLElement>('.chip-pill-btn.is-active');
      if (!active) {
        this.pill.update((prev) => (prev.visible ? { ...prev, visible: false } : prev));
        return;
      }
      const trackRect = track.getBoundingClientRect();
      const btnRect = active.getBoundingClientRect();
      const width = Math.round(btnRect.width);
      this.pill.set({
        x: Math.round(btnRect.left - trackRect.left + track.scrollLeft),
        y: Math.round(btnRect.top - trackRect.top + track.scrollTop),
        width,
        height: Math.round(btnRect.height),
        visible: width > 0,
        ready: animate,
      });
      if (!animate) {
        requestAnimationFrame(() => this.pill.update((prev) => ({ ...prev, ready: true })));
      }
    });
  }
}
