import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, TemplateRef, computed, input, output } from '@angular/core';
import { SplitterModule } from '@syncfusion/ej2-angular-layouts';
import { ExpandedEventArgs, Orientation, ResizeEventArgs, ResizingEventArgs, SplitterModel } from '@syncfusion/ej2-layouts';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';

export interface SfSplitterPane {
  size?: string;
  min?: string;
  max?: string;
  collapsible?: boolean;
  collapsed?: boolean;
  resizable?: boolean;
  content?: string;
  cssClass?: string;
}

export interface SfSplitterPaneContext {
  $implicit: SfSplitterPane;
  index: number;
}

export interface SfSplitterOptions extends Partial<SplitterModel> {
  motion?: MotionInput;
}

/**
 * Two-pane master/detail by default. Pass `panes` (or `options.paneSettings`) for N panes,
 * including collapsible ones. Nest another `app-sf-splitter` in a pane template or in the
 * master/detail slots.
 */
@Component({
  selector: 'app-sf-splitter',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SplitterModule, MotionWrapperComponent, NgTemplateOutlet],
  template: `
    <app-motion-wrapper [config]="options().motion ?? motion()" variant="fade-up">
      <ejs-splitter
        [width]="resolvedWidth()"
        [height]="resolvedHeight()"
        [separatorSize]="resolvedSeparator()"
        [orientation]="resolvedOrientation()"
        [cssClass]="options().cssClass ?? ''"
        [enabled]="options().enabled ?? true"
        [enableReversePanes]="options().enableReversePanes ?? false"
        [enablePersistence]="options().enablePersistence ?? false"
        [enableHtmlSanitizer]="options().enableHtmlSanitizer ?? true"
        (resizeStart)="resizeStart.emit($event)"
        (resizing)="resizing.emit($event)"
        (resizeStop)="resizeStop.emit($event)"
        (collapsed)="collapsed.emit($event)"
        (expanded)="expanded.emit($event)"
      >
        <e-panes>
          @if (activePanes(); as panes) {
            @for (pane of panes; track $index) {
              <e-pane
                [size]="pane.size ?? ''"
                [min]="pane.min ?? ''"
                [max]="pane.max ?? ''"
                [collapsible]="pane.collapsible ?? false"
                [collapsed]="pane.collapsed ?? false"
                [resizable]="pane.resizable ?? true"
                [cssClass]="pane.cssClass ?? ''"
              >
                <ng-template #content>
                  <div class="sf-pane">
                    @if (paneTemplate(); as tpl) {
                      <ng-container *ngTemplateOutlet="tpl; context: paneContext(pane, $index)" />
                    } @else {
                      {{ pane.content }}
                    }
                  </div>
                </ng-template>
              </e-pane>
            }
          } @else {
            <e-pane [size]="masterSize()" [min]="masterMin()" [collapsible]="masterCollapsible()">
              <ng-template #content>
                <div class="sf-pane">
                  <ng-content select="[master]" />
                </div>
              </ng-template>
            </e-pane>
            <e-pane [min]="detailMin()" [collapsible]="detailCollapsible()">
              <ng-template #content>
                <div class="sf-pane">
                  <ng-content select="[detail]" />
                </div>
              </ng-template>
            </e-pane>
          }
        </e-panes>
      </ejs-splitter>
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: block; width: 100%; min-width: 0; }
    .sf-pane {
      box-sizing: border-box;
      height: 100%;
      overflow: auto;
      padding: var(--space-3);
    }
  `,
})
export class SfSplitterComponent {
  readonly height = input('320px');
  readonly orientation = input<Orientation>('Horizontal');
  readonly separatorSize = input(4);
  readonly masterSize = input('36%');
  readonly masterMin = input('160px');
  readonly detailMin = input('180px');
  readonly masterCollapsible = input(false);
  readonly detailCollapsible = input(false);
  readonly panes = input<readonly SfSplitterPane[]>([]);
  readonly paneTemplate = input<TemplateRef<SfSplitterPaneContext> | undefined>(undefined);
  readonly motion = input<MotionInput>(undefined);
  readonly options = input<SfSplitterOptions>({});

  readonly resizeStart = output<ResizeEventArgs>();
  readonly resizing = output<ResizingEventArgs>();
  readonly resizeStop = output<ResizingEventArgs>();
  readonly collapsed = output<ExpandedEventArgs>();
  readonly expanded = output<ExpandedEventArgs>();

  protected readonly resolvedWidth = computed(() => this.options().width ?? '100%');
  protected readonly resolvedHeight = computed(() => this.options().height ?? this.height());
  protected readonly resolvedSeparator = computed(() => this.options().separatorSize ?? this.separatorSize());
  protected readonly resolvedOrientation = computed(() => this.options().orientation ?? this.orientation());

  /** `null` keeps the master/detail projection. */
  protected readonly activePanes = computed((): SfSplitterPane[] | null => {
    const fromOptions = this.options().paneSettings;
    if (fromOptions && fromOptions.length) return fromOptions.map(toPane);
    const panes = this.panes();
    if (panes.length) return [...panes];
    return null;
  });

  protected paneContext(pane: SfSplitterPane, index: number): SfSplitterPaneContext {
    return { $implicit: pane, index };
  }
}

function toPane(pane: NonNullable<SplitterModel['paneSettings']>[number]): SfSplitterPane {
  return {
    size: pane.size,
    min: pane.min,
    max: pane.max,
    collapsible: pane.collapsible,
    collapsed: pane.collapsed,
    resizable: pane.resizable,
    cssClass: pane.cssClass,
    content: typeof pane.content === 'string' ? pane.content : undefined,
  };
}
