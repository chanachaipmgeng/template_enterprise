import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import {
  type BlockEditorModel,
  BlockEditorComponent,
  BlockEditorModule,
  type BlockModel,
  type CommandItemModel,
} from '@syncfusion/ej2-angular-blockeditor';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { registerEditorThai } from '../sf-editor-l10n';
import { applyUnboundOptions } from '../sf-options';

registerEditorThai();

export type { BlockModel, CommandItemModel };

const BOUND = [
  'blocks',
  'height',
  'width',
  'readOnly',
  'enableDragAndDrop',
  'enableHtmlSanitizer',
  'commandMenuSettings',
  'cssClass',
] as const;

@Component({
  selector: 'app-sf-block-editor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BlockEditorModule, MotionWrapperComponent],
  template: `
    <app-motion-wrapper [config]="motion()" variant="none">
      <ejs-blockeditor
        #editor
        [height]="resolvedHeight()"
        [width]="resolvedWidth()"
        [blocks]="editorBlocks()"
        [readOnly]="resolvedReadOnly()"
        [enableDragAndDrop]="resolvedDrag()"
        [enableHtmlSanitizer]="resolvedSanitize()"
        [commandMenuSettings]="commandMenu()"
        [cssClass]="resolvedCssClass()"
        (created)="publish()"
        (blockChanged)="publish()"
      />
    </app-motion-wrapper>
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
      min-width: 0;
    }
  `,
})
export class SfBlockEditorComponent {
  private readonly editor = viewChild<BlockEditorComponent>('editor');
  private readonly ready = signal(false);

  readonly blocks = input<readonly BlockModel[]>([]);
  /** Custom slash commands. An empty list keeps the built-in menu. */
  readonly commands = input<readonly CommandItemModel[] | null>(null);
  readonly height = input('480px');
  readonly width = input('100%');
  readonly readOnly = input(false);
  readonly dragReorder = input(true);
  readonly enableHtmlSanitizer = input(true);
  readonly cssClass = input('');
  readonly motion = input<MotionInput>('none');
  /** Any BlockEditor property. Wins over the matching first-class input. */
  readonly options = input<Partial<BlockEditorModel>>({});
  readonly blocksChange = output<BlockModel[]>();

  protected readonly resolvedHeight = computed(() => {
    const height = this.options().height;
    return height == null ? this.height() : String(height);
  });
  protected readonly resolvedWidth = computed(() => {
    const width = this.options().width;
    return width == null ? this.width() : String(width);
  });
  protected readonly resolvedReadOnly = computed(() => this.options().readOnly ?? this.readOnly());
  protected readonly resolvedDrag = computed(
    () => this.options().enableDragAndDrop ?? this.dragReorder(),
  );
  protected readonly resolvedSanitize = computed(
    () => this.options().enableHtmlSanitizer ?? this.enableHtmlSanitizer(),
  );
  protected readonly resolvedCssClass = computed(() => this.options().cssClass ?? this.cssClass());
  protected readonly editorBlocks = computed(() =>
    cloneBlocks(this.options().blocks ?? this.blocks()),
  );
  protected readonly commandMenu = computed(() => {
    if (this.options().commandMenuSettings) return this.options().commandMenuSettings;
    const commands = this.commands();
    return { commands: commands ? [...commands] : [] };
  });

  constructor() {
    effect(() => {
      const editor = this.editor();
      if (!this.ready() || !editor) return;
      applyUnboundOptions(editor, this.options(), BOUND);
    });
  }

  blockEditor(): BlockEditorComponent | undefined {
    return this.editor();
  }

  /** Current document as block JSON. */
  toJson(): BlockModel[] {
    try {
      return readBlocks(this.editor()?.getDataAsJson(), this.editorBlocks());
    } catch {
      return [...this.editorBlocks()];
    }
  }

  protected publish(): void {
    this.ready.set(true);
    this.blocksChange.emit(this.toJson());
  }
}

function cloneBlocks(blocks: readonly BlockModel[]): BlockModel[] {
  try {
    return structuredClone(blocks) as BlockModel[];
  } catch {
    return blocks.map((block) => ({ ...block, content: block.content ? [...block.content] : [] }));
  }
}

function readBlocks(
  raw: BlockModel | BlockModel[] | undefined,
  fallback: readonly BlockModel[],
): BlockModel[] {
  if (Array.isArray(raw)) return raw;
  if (raw) return [raw];
  return [...fallback];
}
