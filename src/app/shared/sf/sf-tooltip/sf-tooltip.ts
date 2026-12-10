import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  TemplateRef,
  computed,
  effect,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { TooltipComponent, TooltipModule } from '@syncfusion/ej2-angular-popups';
import { Position, TooltipModel } from '@syncfusion/ej2-popups';

export type SfTooltipPosition = Position;
export type SfTooltipOpenMode = 'Auto' | 'Hover' | 'Click' | 'Focus' | 'Custom';

export type SfTooltipOptions = Partial<TooltipModel>;

@Component({
  selector: 'app-sf-tooltip',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TooltipModule, NgTemplateOutlet],
  host: {
    '[class.is-stretch]': 'stretch()',
    '[class.is-fill]': 'fill()',
  },
  template: `
    <ejs-tooltip
      [content]="resolvedContent()"
      [position]="resolvedPosition()"
      [opensOn]="resolvedOpensOn()"
      [openDelay]="resolvedOpenDelay()"
      [closeDelay]="resolvedCloseDelay()"
      [isSticky]="resolvedSticky()"
      [mouseTrail]="resolvedFollowCursor()"
      [width]="resolvedWidth()"
      [height]="resolvedHeight()"
      [cssClass]="resolvedCssClass()"
      [showTipPointer]="options().showTipPointer ?? true"
      [windowCollision]="options().windowCollision ?? true"
      [offsetX]="options().offsetX ?? 0"
      [offsetY]="options().offsetY ?? 0"
      [tipPointerPosition]="options().tipPointerPosition ?? 'Auto'"
      [container]="resolvedContainer()"
      [enableHtmlSanitizer]="options().enableHtmlSanitizer ?? true"
      (beforeOpen)="guard($event)"
    >
      <ng-content />
      @if (contentView(); as tpl) {
        <ng-template #content>
          <ng-container *ngTemplateOutlet="tpl" />
        </ng-template>
      }
    </ejs-tooltip>
  `,
  styles: `
    :host {
      display: inline-flex;
      vertical-align: middle;
      max-width: 100%;
    }
    :host(.is-stretch),
    :host(.is-fill) {
      display: flex;
      width: 100%;
      min-width: 0;
    }
    :host(.is-fill) {
      flex: 1 1 auto;
    }
    :host(.is-stretch) ejs-tooltip,
    :host(.is-fill) ejs-tooltip {
      display: flex;
      flex: 1 1 auto;
      width: 100%;
      min-width: 0;
    }
  `,
})
export class SfTooltipComponent {
  private readonly tipRef = viewChild(TooltipComponent);
  private alive = true;

  readonly content = input('');
  readonly position = input<SfTooltipPosition>('BottomCenter');
  readonly opensOn = input<SfTooltipOpenMode>('Hover');
  readonly openDelay = input(180);
  readonly closeDelay = input(0);
  readonly sticky = input(false);
  readonly followCursor = input(false);
  readonly width = input<string | number>('auto');
  readonly height = input<string | number>('auto');
  readonly target = input('');
  readonly contentTemplate = input<TemplateRef<unknown> | undefined>(undefined);
  readonly cssClass = input('');
  readonly stretch = input(false);
  readonly fill = input(false);
  readonly options = input<SfTooltipOptions>({});

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.alive = false;
    });
    effect(() => {
      const tip = this.tipRef();
      const target = this.resolvedTarget();
      if (!tip || !target) return;
      queueMicrotask(() => {
        if (!this.alive || !tip.element) return;
        tip.target = target;
        tip.dataBind();
      });
    });
  }

  protected readonly resolvedPosition = computed(() => this.options().position ?? this.position());
  protected readonly resolvedOpensOn = computed(() => this.options().opensOn ?? this.opensOn());
  protected readonly resolvedOpenDelay = computed(() => this.options().openDelay ?? this.openDelay());
  protected readonly resolvedCloseDelay = computed(() => this.options().closeDelay ?? this.closeDelay());
  protected readonly resolvedSticky = computed(() => this.options().isSticky ?? this.sticky());
  protected readonly resolvedFollowCursor = computed(() => this.options().mouseTrail ?? this.followCursor());
  protected readonly resolvedWidth = computed(() => this.options().width ?? this.width());
  protected readonly resolvedHeight = computed(() => this.options().height ?? this.height());
  protected readonly resolvedContainer = computed(() => this.options().container ?? 'body');

  protected readonly resolvedCssClass = computed(() => {
    const extra = this.options().cssClass ?? this.cssClass();
    return extra ? `app-sf-tooltip ${extra}` : 'app-sf-tooltip';
  });

  protected readonly contentView = computed(() => {
    if (this.options().content !== undefined) return null;
    return this.contentTemplate() ?? null;
  });

  protected readonly resolvedContent = computed((): TooltipModel['content'] => {
    if (this.options().content !== undefined) return this.options().content;
    if (this.contentTemplate()) return '';
    return this.content();
  });

  private readonly resolvedTarget = computed(() => (this.options().target ?? this.target()).trim());

  protected guard(args: { cancel?: boolean }): void {
    if (this.hasBody()) return;
    args.cancel = true;
  }

  private hasBody(): boolean {
    if (this.contentView()) return true;
    if (this.resolvedTarget()) return true;
    const content = this.options().content;
    if (content !== undefined) {
      if (typeof content === 'string') return content.trim().length > 0;
      return content != null;
    }
    return this.content().trim().length > 0;
  }
}
