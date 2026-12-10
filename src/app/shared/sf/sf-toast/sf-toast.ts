import {
  AfterViewInit,
  ApplicationRef,
  ChangeDetectionStrategy,
  Component,
  ComponentRef,
  EnvironmentInjector,
  Injectable,
  OnDestroy,
  ViewChild,
  createComponent,
  inject,
  input,
} from '@angular/core';
import { L10n } from '@syncfusion/ej2-base';
import {
  ButtonModelPropsModel,
  ProgressDirectionType,
  ToastComponent,
  ToastModel,
  ToastModule,
  ToastPositionModel,
  ToastUtility,
} from '@syncfusion/ej2-angular-notifications';
import { MotionInput } from '../../motion/motion-wrapper';

export type SfToastSeverity = 'info' | 'success' | 'warning' | 'error';

export interface SfToastButton {
  text: string;
  cssClass?: string;
  click?: () => void;
}

/** Per-call fields. `options` wins when it sets the same Toast property. */
export interface SfToastRequest {
  content: string;
  title?: string;
  severity?: SfToastSeverity;
  timeOut?: number;
  showProgressBar?: boolean;
  progressDirection?: ProgressDirectionType;
  newestOnTop?: boolean;
  position?: ToastPositionModel;
  cssClass?: string;
  buttons?: readonly SfToastButton[];
  options?: Partial<ToastModel>;
}

const TOAST_LOCALE = {
  close: 'ปิด',
  titleInfo: 'ข้อมูล',
  titleSuccess: 'สำเร็จ',
  titleWarning: 'คำเตือน',
  titleError: 'ผิดพลาด',
};

let toastLocaleReady = false;

/** Defaults match shell-notice. A later `toast` block in syncfusion-th.ts overrides these keys. */
function ensureToastLocale(): void {
  if (toastLocaleReady) return;
  toastLocaleReady = true;
  L10n.load({
    th: { toast: TOAST_LOCALE },
    'en-US': { toast: TOAST_LOCALE },
  });
}

function toastConstant(key: keyof typeof TOAST_LOCALE): string {
  ensureToastLocale();
  return new L10n('toast', TOAST_LOCALE).getConstant(key) || TOAST_LOCALE[key];
}

export function sfToastTitle(severity: SfToastSeverity = 'info', custom?: string): string {
  if (custom?.trim()) return custom.trim();
  switch (severity) {
    case 'success':
      return toastConstant('titleSuccess');
    case 'warning':
      return toastConstant('titleWarning');
    case 'error':
      return toastConstant('titleError');
    default:
      return toastConstant('titleInfo');
  }
}

export function sfToastCssClass(severity: SfToastSeverity = 'info'): string {
  switch (severity) {
    case 'success':
      return 'e-toast-success';
    case 'warning':
      return 'e-toast-warning';
    case 'error':
      return 'e-toast-danger';
    default:
      return 'e-toast-info';
  }
}

function sfToastIcon(severity: SfToastSeverity): string {
  switch (severity) {
    case 'success':
      return 'e-toast-success-icon';
    case 'warning':
      return 'e-toast-warning-icon';
    case 'error':
      return 'e-toast-error-icon';
    default:
      return 'e-toast-info-icon';
  }
}

function mergeClass(tone: string, custom?: string): string {
  if (!custom?.trim()) return tone;
  const parts = custom.trim().split(/\s+/);
  return parts.includes(tone) ? parts.join(' ') : `${tone} ${parts.join(' ')}`;
}

function defined<T extends object>(value: T): Partial<T> {
  return Object.fromEntries(Object.entries(value).filter(([, entry]) => entry !== undefined)) as Partial<T>;
}

function toButtonModels(buttons: readonly SfToastButton[] | undefined): ButtonModelPropsModel[] | undefined {
  if (!buttons?.length) return undefined;
  return buttons.map((button) => ({
    model: { content: button.text, cssClass: button.cssClass },
    click: button.click ? () => button.click?.() : undefined,
  }));
}

@Component({
  selector: 'app-sf-toast',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ToastModule],
  template: `
    <ejs-toast
      #toast
      [position]="resolvedPosition()"
      [timeOut]="resolvedTimeOut()"
      [showProgressBar]="resolvedShowProgressBar()"
      [showCloseButton]="resolvedShowCloseButton()"
      [newestOnTop]="resolvedNewestOnTop()"
      [target]="resolvedTarget()"
      [animation]="resolvedAnimation()"
    />
  `,
  styles: `
    :host { display: contents; }
  `,
})
export class SfToastComponent implements AfterViewInit, OnDestroy {
  private readonly toasts = inject(SfToastService);

  @ViewChild('toast', { static: true }) private toast?: ToastComponent;

  readonly position = input<ToastPositionModel>({ X: 'Right', Y: 'Bottom' });
  readonly timeOut = input(5000);
  readonly showProgressBar = input(false);
  readonly showCloseButton = input(true);
  readonly newestOnTop = input(true);
  readonly target = input<string | HTMLElement | null>(null);
  readonly cssClass = input('');
  /** Toast owns its animation. `'none'` or `false` shortens show and hide to a tick. */
  readonly motion = input<MotionInput>(undefined);
  readonly options = input<Partial<ToastModel>>({});

  ngAfterViewInit(): void {
    this.toasts.register(this);
  }

  ngOnDestroy(): void {
    this.toasts.unregister(this);
  }

  open(model: ToastModel): boolean {
    if (!this.toast) return false;
    this.toast.show(model);
    return true;
  }

  protected resolvedPosition(): ToastPositionModel {
    return this.options().position ?? this.position();
  }

  protected resolvedTimeOut(): number {
    return this.options().timeOut ?? this.timeOut();
  }

  protected resolvedShowProgressBar(): boolean {
    return this.options().showProgressBar ?? this.showProgressBar();
  }

  protected resolvedShowCloseButton(): boolean {
    return this.options().showCloseButton ?? this.showCloseButton();
  }

  protected resolvedNewestOnTop(): boolean {
    return this.options().newestOnTop ?? this.newestOnTop();
  }

  protected resolvedTarget(): string | HTMLElement | undefined {
    const target = this.options().target ?? this.target();
    if (typeof target === 'string') return target;
    if (target instanceof HTMLElement) return target;
    return undefined;
  }

  protected resolvedAnimation(): ToastModel['animation'] {
    if (this.options().animation) return this.options().animation;
    const motion = this.motion();
    const off = motion === false || motion === 'none' || (typeof motion === 'object' && !!motion?.disabled);
    if (!off) return undefined;
    return {
      show: { effect: 'FadeIn', duration: 1, easing: 'ease' },
      hide: { effect: 'FadeOut', duration: 1, easing: 'ease' },
    };
  }
}

@Injectable({ providedIn: 'root' })
export class SfToastService {
  private readonly appRef = inject(ApplicationRef);
  private readonly environment = inject(EnvironmentInjector);
  private host: SfToastComponent | null = null;
  private floating: ComponentRef<SfToastComponent> | null = null;

  constructor() {
    ensureToastLocale();
  }

  register(host: SfToastComponent): void {
    if (this.floating && host !== this.floating.instance) {
      this.discardFloating();
    }
    this.host = host;
  }

  unregister(host: SfToastComponent): void {
    if (this.host === host) this.host = null;
  }

  show(request: SfToastRequest): void {
    const host = this.ensure();
    const model = this.toModel(request);
    if (!host?.open(model)) {
      ToastUtility.show(model);
    }
  }

  info(content: string, title?: string): void {
    this.show({ content, title, severity: 'info' });
  }

  success(content: string, title?: string): void {
    this.show({ content, title, severity: 'success' });
  }

  warning(content: string, title?: string): void {
    this.show({ content, title, severity: 'warning' });
  }

  error(content: string, title?: string): void {
    this.show({ content, title, severity: 'error' });
  }

  private ensure(): SfToastComponent | null {
    if (this.host) return this.host;
    if (typeof document === 'undefined') return null;
    const ref = createComponent(SfToastComponent, { environmentInjector: this.environment });
    this.floating = ref;
    this.appRef.attachView(ref.hostView);
    document.body.appendChild(ref.location.nativeElement);
    ref.changeDetectorRef.detectChanges();
    this.host = ref.instance;
    return ref.instance;
  }

  private discardFloating(): void {
    const extra = this.floating;
    if (!extra) return;
    this.floating = null;
    const element = extra.location.nativeElement as HTMLElement;
    extra.destroy();
    element.remove();
  }

  private toModel(request: SfToastRequest): ToastModel {
    const host = this.host;
    const hostOptions = host?.options() ?? {};
    const severity = request.severity ?? 'info';
    const tone = sfToastCssClass(severity);
    const requestFields: Partial<ToastModel> = defined({
      content: request.content,
      title: request.title === undefined ? sfToastTitle(severity) : sfToastTitle(severity, request.title),
      timeOut: request.timeOut,
      showProgressBar: request.showProgressBar,
      progressDirection: request.progressDirection,
      newestOnTop: request.newestOnTop,
      position: request.position,
      buttons: toButtonModels(request.buttons),
      icon: sfToastIcon(severity),
    });
    const merged: ToastModel = {
      content: request.content,
      title: sfToastTitle(severity),
      timeOut: host?.timeOut(),
      showProgressBar: host?.showProgressBar(),
      showCloseButton: host?.showCloseButton(),
      newestOnTop: host?.newestOnTop(),
      position: host?.position(),
      target: host?.target() ?? undefined,
      icon: sfToastIcon(severity),
      ...hostOptions,
      ...requestFields,
      ...(request.options ?? {}),
    };
    const custom = request.options?.cssClass ?? request.cssClass ?? hostOptions.cssClass ?? host?.cssClass();
    merged.cssClass = mergeClass(tone, custom);
    if (!merged.buttons) delete merged.buttons;
    return merged;
  }
}
