import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, TemplateRef, computed, input, output, viewChild } from '@angular/core';
import { DashboardLayoutComponent, DashboardLayoutModule } from '@syncfusion/ej2-angular-layouts';
import { DashboardLayoutModel, PanelModel } from '@syncfusion/ej2-layouts';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';

export interface SfDashboardPanel {
  id?: string;
  row?: number;
  col?: number;
  sizeX?: number;
  sizeY?: number;
  minSizeX?: number;
  minSizeY?: number;
  maxSizeX?: number;
  maxSizeY?: number;
  header?: string;
  content?: string;
  cssClass?: string;
  enabled?: boolean;
  zIndex?: number;
}

export interface SfDashboardOptions extends Partial<DashboardLayoutModel> {
  motion?: MotionInput;
  height?: string;
}

@Component({
  selector: 'app-sf-dashboard-layout',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DashboardLayoutModule, MotionWrapperComponent, NgTemplateOutlet],
  template: `
    <app-motion-wrapper [config]="options().motion ?? motion()" variant="none" [style.height]="resolvedHeight()">
      <ejs-dashboardlayout
        [columns]="resolvedColumns()"
        [cellSpacing]="resolvedSpacing()"
        [cellAspectRatio]="options().cellAspectRatio ?? cellAspectRatio()"
        [allowDragging]="resolvedDragging()"
        [allowResizing]="resolvedResizing()"
        [allowFloating]="resolvedFloating()"
        [allowPushing]="options().allowPushing ?? true"
        [mediaQuery]="options().mediaQuery ?? mediaQuery()"
        [showGridLines]="options().showGridLines ?? showGridLines()"
        [draggableHandle]="options().draggableHandle ?? draggableHandle()"
        [resizableHandles]="resolvedHandles()"
        [enablePersistence]="options().enablePersistence ?? false"
        [enableHtmlSanitizer]="options().enableHtmlSanitizer ?? true"
        (change)="emitLayout()"
        (dragStop)="emitLayout()"
        (resizeStop)="emitLayout()"
      >
        <e-panels>
          @for (panel of resolvedPanels(); track $index) {
            <e-panel
              [id]="panel.id"
              [row]="panel.row ?? 0"
              [col]="panel.col ?? 0"
              [sizeX]="panel.sizeX ?? 1"
              [sizeY]="panel.sizeY ?? 1"
              [minSizeX]="panel.minSizeX ?? 1"
              [minSizeY]="panel.minSizeY ?? 1"
              [maxSizeX]="panel.maxSizeX ?? null"
              [maxSizeY]="panel.maxSizeY ?? null"
              [header]="panel.header ?? ''"
              [content]="panelBody(panel)"
              [cssClass]="panel.cssClass ?? ''"
              [enabled]="panel.enabled ?? true"
              [zIndex]="panel.zIndex ?? 1000"
            >
              @if (contentTemplate(); as tpl) {
                <ng-template #content>
                  <ng-container *ngTemplateOutlet="tpl; context: { $implicit: panel }" />
                </ng-template>
              }
            </e-panel>
          }
        </e-panels>
      </ejs-dashboardlayout>
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: block; width: 100%; min-width: 0; }
  `,
})
export class SfDashboardLayoutComponent {
  private readonly boardRef = viewChild(DashboardLayoutComponent);

  readonly panels = input<readonly SfDashboardPanel[]>([]);
  /** Syncfusion's own default is 1. Six columns is the usable dashboard grid. */
  readonly columns = input(6);
  readonly cellSpacing = input<readonly number[]>([5, 5]);
  readonly cellAspectRatio = input(1);
  readonly allowDragging = input(true);
  readonly allowResizing = input(false);
  readonly allowFloating = input(true);
  readonly mediaQuery = input('max-width:600px');
  readonly showGridLines = input(false);
  readonly draggableHandle = input('');
  readonly resizableHandles = input<string[]>(['e-south-east']);
  readonly height = input<string | undefined>(undefined);
  readonly contentTemplate = input<TemplateRef<{ $implicit: PanelModel }> | undefined>(undefined);
  /** The grid measures its cells, so the entrance motion stays off. */
  readonly motion = input<MotionInput>('none');
  readonly options = input<SfDashboardOptions>({});
  readonly layoutChange = output<PanelModel[]>();

  protected readonly resolvedColumns = computed(() => this.options().columns ?? this.columns());
  protected readonly resolvedSpacing = computed(() => [...(this.options().cellSpacing ?? this.cellSpacing())]);
  protected readonly resolvedDragging = computed(() => this.options().allowDragging ?? this.allowDragging());
  protected readonly resolvedResizing = computed(() => this.options().allowResizing ?? this.allowResizing());
  protected readonly resolvedFloating = computed(() => this.options().allowFloating ?? this.allowFloating());
  protected readonly resolvedHandles = computed(() => this.options().resizableHandles ?? [...this.resizableHandles()]);
  protected readonly resolvedHeight = computed(() => this.options().height ?? this.height() ?? null);

  protected readonly resolvedPanels = computed((): PanelModel[] => {
    const source = this.options().panels ?? this.panels();
    return source.map((panel, index) => ({
      ...panel,
      id: panel.id || `panel-${index}`,
    }));
  });

  protected panelBody(panel: PanelModel): PanelModel['content'] {
    if (this.contentTemplate()) return '';
    return panel.content ?? '';
  }

  protected emitLayout(): void {
    const board = this.boardRef();
    if (!board?.element) return;
    this.layoutChange.emit(board.serialize());
  }
}
