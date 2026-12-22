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
  output,
  viewChild,
} from '@angular/core';
import { DialogComponent, DialogModule } from '@syncfusion/ej2-angular-popups';
import {
  AnimationSettingsModel,
  ButtonPropsModel,
  DialogModel,
  PositionDataModel,
  ResizeDirections,
} from '@syncfusion/ej2-popups';
import { ViewportService } from '../../../core/viewport.service';

export type SfDialogOptions = Partial<DialogModel>;

const DIALOG_ANIMATION: AnimationSettingsModel = { effect: 'Fade', duration: 180 };
const DIALOG_POSITION: PositionDataModel = { X: 'center', Y: 'center' };
/**
 * Syncfusion takes `zIndex` as a number it writes inline, so it cannot read the `--z-*` tokens.
 * 1000 sits above `--z-sticky` and below `--z-drawer`, the same layer Syncfusion's own popups use.
 */
const DIALOG_Z_INDEX = 1000;

@Component({
  selector: 'app-sf-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DialogModule, NgTemplateOutlet],
  template: `
    <ejs-dialog
      [header]="resolvedHeader()"
      [width]="resolvedWidth()"
      [height]="resolvedHeight()"
      [minHeight]="resolvedMinHeight()"
      [visible]="resolvedVisible()"
      [isModal]="resolvedModal()"
      [showCloseIcon]="resolvedShowCloseIcon()"
      [closeOnEscape]="resolvedCloseOnEscape()"
      [allowDragging]="resolvedDraggable()"
      [enableResize]="resolvedResizable()"
      [position]="resolvedPosition()"
      [animationSettings]="resolvedAnimation()"
      [cssClass]="resolvedCssClass()"
      [zIndex]="resolvedZIndex()"
      [enableHtmlSanitizer]="options().enableHtmlSanitizer ?? true"
      [enablePersistence]="options().enablePersistence ?? false"
      (close)="closed.emit()"
    >
      <ng-template #content>
        <ng-content />
        <ng-content select="[footer]" />
      </ng-template>
      @if (footerView(); as footer) {
        <ng-template #footerTemplate>
          <ng-container *ngTemplateOutlet="footer" />
        </ng-template>
      }
    </ejs-dialog>
  `,
})
export class SfDialogComponent {
  private readonly viewport = inject(ViewportService);
  private readonly dialogRef = viewChild(DialogComponent);
  private alive = true;

  readonly header = input('');
  readonly width = input('560px');
  readonly height = input<string | number>('auto');
  readonly minHeight = input<string | number>('');
  readonly visible = input(false);
  /** Modal overlay. Existing dialogs stay modal unless this is turned off. */
  readonly modal = input(true);
  readonly showCloseIcon = input(true);
  readonly closeOnEscape = input(true);
  readonly draggable = input(false);
  readonly resizable = input(false);
  readonly resizeHandles = input<ResizeDirections[] | undefined>(undefined);
  readonly position = input<PositionDataModel | undefined>(undefined);
  readonly buttons = input<ButtonPropsModel[] | undefined>(undefined);
  /** String footer, or an Angular template. A footer template replaces the buttons model. */
  readonly footerTemplate = input<TemplateRef<unknown> | string | undefined>(undefined);
  readonly cssClass = input('');
  readonly zIndex = input<number | undefined>(undefined);
  readonly target = input<HTMLElement | string | undefined>(undefined);
  /** Covers the viewport. Off by default so current dialogs keep the 16px mobile inset. */
  readonly fullscreen = input(false);
  readonly fullscreenOnMobile = input(false);
  readonly options = input<SfDialogOptions>({});
  readonly closed = output<void>();

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.alive = false;
    });
    effect(() => {
      const dialog = this.dialogRef();
      const buttons = this.resolvedButtons();
      const footer = this.footerModel();
      const handles = this.resolvedResizeHandles();
      const target = this.resolvedTarget();
      if (!dialog) return;
      queueMicrotask(() => {
        if (!this.alive || !dialog.element) return;
        let dirty = false;
        // The Angular footer setter only accepts a string. A template uses #footerTemplate.
        if (typeof footer === 'string' && footer !== '') {
          dialog.footerTemplate = footer;
          dirty = true;
        } else if (buttons?.some((button) => button.buttonModel)) {
          dialog.buttons = [...buttons];
          dirty = true;
        }
        if (handles?.length) {
          dialog.resizeHandles = [...handles];
          dirty = true;
        }
        if (target) {
          dialog.target = target;
          dirty = true;
        }
        if (dirty) dialog.dataBind();
      });
    });
  }

  protected readonly resolvedHeader = computed(() => this.options().header ?? this.header());
  protected readonly resolvedVisible = computed(() => this.options().visible ?? this.visible());
  protected readonly resolvedModal = computed(() => this.options().isModal ?? this.modal());
  protected readonly resolvedShowCloseIcon = computed(() => this.options().showCloseIcon ?? this.showCloseIcon());
  protected readonly resolvedCloseOnEscape = computed(() => this.options().closeOnEscape ?? this.closeOnEscape());
  protected readonly resolvedDraggable = computed(() => this.options().allowDragging ?? this.draggable());
  protected readonly resolvedResizable = computed(() => this.options().enableResize ?? this.resizable());
  protected readonly resolvedPosition = computed(() => this.options().position ?? this.position() ?? DIALOG_POSITION);
  protected readonly resolvedAnimation = computed(() => this.options().animationSettings ?? DIALOG_ANIMATION);
  protected readonly resolvedMinHeight = computed(() => this.options().minHeight ?? this.minHeight());
  protected readonly resolvedZIndex = computed(() => this.options().zIndex ?? this.zIndex() ?? DIALOG_Z_INDEX);

  private readonly fullscreenActive = computed(
    () => this.fullscreen() || (this.fullscreenOnMobile() && this.viewport.isMobile()),
  );

  protected readonly resolvedWidth = computed(() => {
    const width = this.options().width;
    if (width != null && width !== '') return width;
    if (this.fullscreenActive()) return '100%';
    return this.viewport.isMobile() ? 'calc(100vw - 16px)' : this.width();
  });

  protected readonly resolvedHeight = computed(() => {
    const height = this.options().height;
    if (height != null && height !== '') return height;
    if (this.fullscreenActive()) return '100%';
    return this.height();
  });

  protected readonly resolvedCssClass = computed(() => {
    const extra = this.options().cssClass ?? this.cssClass();
    return this.fullscreenActive() ? ['app-sf-dialog-fullscreen', extra].filter(Boolean).join(' ') : extra;
  });

  protected readonly resolvedButtons = computed(() => this.options().buttons ?? this.buttons());

  protected readonly resolvedResizeHandles = computed(
    () => this.options().resizeHandles ?? this.resizeHandles(),
  );

  protected readonly resolvedTarget = computed(() => this.options().target ?? this.target());

  /** Angular template footer. A string or model footer is applied on the dialog instance. */
  protected readonly footerView = computed(() => {
    if (this.options().footerTemplate != null) return null;
    const value = this.footerTemplate();
    return isTemplate(value) ? value : null;
  });

  private readonly footerModel = computed(() => {
    const fromOptions = this.options().footerTemplate;
    if (fromOptions != null) return fromOptions;
    const value = this.footerTemplate();
    return typeof value === 'string' ? value : null;
  });
}

function isTemplate(value: unknown): value is TemplateRef<unknown> {
  return !!value && typeof value === 'object' && 'createEmbeddedView' in value && !('nodeType' in value);
}
