import { ChangeDetectionStrategy, Component, computed, input, model, output, TemplateRef } from '@angular/core';
import {
  SpeedDialModule,
  type FabPosition,
  type LinearDirection,
  type RadialSettingsModel,
  type SpeedDialItemEventArgs,
  type SpeedDialItemModel,
  type SpeedDialMode,
  type SpeedDialModel,
} from '@syncfusion/ej2-angular-buttons';
import { MotionInput } from '../../motion/motion-wrapper';
import { type SfFabPosition } from '../sf-fab/sf-fab';

export interface SfSpeedDialItem {
  id: string;
  text?: string;
  iconCss?: string;
  title?: string;
  disabled?: boolean;
}

export interface SfSpeedDialOptions extends Partial<SpeedDialModel> {
  motion?: MotionInput;
}

/**
 * Speed dial. Motion is ignored: a transformed ancestor misplaces the action items.
 */
@Component({
  selector: 'app-sf-speed-dial',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SpeedDialModule],
  host: { '[attr.data-sf-motion]': 'ignoredMotion()' },
  template: `
    <div class="sf-anchor" #anchor>
      <button
        ejs-speeddial
        type="button"
        [content]="resolvedContent()"
        [items]="resolvedItems()"
        [mode]="resolvedMode()"
        [direction]="resolvedDirection()"
        [opensOnHover]="resolvedHover()"
        [modal]="resolvedModal()"
        [position]="resolvedPosition()"
        [target]="resolvedTarget(anchor)"
        [visible]="resolvedVisible()"
        [openIconCss]="options().openIconCss ?? openIconCss()"
        [closeIconCss]="options().closeIconCss ?? closeIconCss()"
        [cssClass]="options().cssClass ?? cssClass()"
        [disabled]="options().disabled ?? disabled()"
        [isPrimary]="options().isPrimary ?? isPrimary()"
        [iconPosition]="options().iconPosition ?? 'Left'"
        [itemTemplate]="resolvedItemTemplate()"
        [popupTemplate]="resolvedPopupTemplate()"
        [radialSettings]="resolvedRadial()"
        (clicked)="onItemClick($event)"
      >{{ resolvedContent() }}</button>
    </div>
  `,
  styles: `
    :host { display: block; }
    .sf-anchor {
      position: relative;
      min-height: 18rem;
    }
  `,
})
export class SfSpeedDialComponent {
  readonly content = input('');
  readonly items = input<readonly SfSpeedDialItem[]>([]);
  readonly mode = input<SpeedDialMode | `${SpeedDialMode}`>('Linear');
  readonly direction = input<LinearDirection | `${LinearDirection}`>('Auto');
  readonly opensOnHover = input(false);
  readonly modal = input(false);
  readonly position = input<SfFabPosition>('BottomRight');
  readonly target = input<string | HTMLElement>('');
  readonly visible = model(true);
  readonly openIconCss = input('e-icons e-plus');
  readonly closeIconCss = input('e-icons e-close');
  readonly disabled = input(false);
  readonly isPrimary = input(true);
  readonly cssClass = input('');
  readonly itemTemplate = input<TemplateRef<unknown> | string | null>(null);
  readonly popupTemplate = input<TemplateRef<unknown> | string | null>(null);
  readonly motion = input<MotionInput>('none');
  readonly options = input<SfSpeedDialOptions>({});
  readonly itemClick = output<SpeedDialItemEventArgs>();

  private readonly radialFallback: RadialSettingsModel = { direction: 'Auto' };

  protected readonly resolvedContent = computed(() => this.options().content ?? this.content());
  protected readonly resolvedItems = computed<SpeedDialItemModel[]>(() => [...(this.options().items ?? this.items())]);
  protected readonly resolvedMode = computed(() => this.options().mode ?? this.mode());
  protected readonly resolvedDirection = computed(
    () => (this.options().direction as LinearDirection | undefined) ?? this.direction(),
  );
  protected readonly resolvedHover = computed(() => this.options().opensOnHover ?? this.opensOnHover());
  protected readonly resolvedModal = computed(() => this.options().modal ?? this.modal());
  protected readonly resolvedPosition = computed(
    () => (this.options().position as FabPosition | undefined) ?? this.position(),
  );
  protected readonly resolvedVisible = computed(() => this.options().visible ?? this.visible());
  protected readonly resolvedItemTemplate = computed(
    () => this.itemTemplate() ?? this.options().itemTemplate ?? '',
  );
  protected readonly resolvedPopupTemplate = computed(
    () => this.popupTemplate() ?? this.options().popupTemplate ?? '',
  );
  protected readonly resolvedRadial = computed(() => this.options().radialSettings ?? this.radialFallback);
  protected readonly ignoredMotion = computed(() => {
    void this.motion();
    void this.options().motion;
    return 'none';
  });

  protected resolvedTarget(anchor: HTMLElement): string | HTMLElement {
    return this.options().target || this.target() || anchor;
  }

  protected onItemClick(event: SpeedDialItemEventArgs): void {
    this.itemClick.emit(event);
  }
}
