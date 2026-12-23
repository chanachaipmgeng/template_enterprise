import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, TemplateRef, computed, input, output } from '@angular/core';
import {
  ConstraintType,
  DialogFieldsModel,
  DragEventArgs,
  KanbanModel,
  KanbanModule,
} from '@syncfusion/ej2-angular-kanban';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';

export interface SfKanbanColumn {
  key: string;
  header: string;
  minCount?: number;
  maxCount?: number;
  allowToggle?: boolean;
  showItemCount?: boolean;
}

export interface SfKanbanCard {
  id: string;
  title: string;
  status: string;
  summary?: string;
  tags?: string;
  swimlane?: string;
  swimlaneText?: string;
}

const DIALOG_FIELDS: DialogFieldsModel[] = [
  { key: 'Title', type: 'TextBox' },
  { key: 'Summary', type: 'TextArea' },
  { key: 'Status', type: 'DropDown' },
  { key: 'Tags', type: 'TextBox' },
];

@Component({
  selector: 'app-sf-kanban',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [KanbanModule, MotionWrapperComponent, NgTemplateOutlet],
  template: `
    <app-motion-wrapper [config]="motion()" variant="none">
      <ejs-kanban
        [keyField]="options().keyField ?? 'Status'"
        width="100%"
        [height]="options().height ?? height()"
        [dataSource]="resolvedRows()"
        [columns]="resolvedColumns()"
        [cardSettings]="resolvedCards()"
        [swimlaneSettings]="resolvedSwimlane()"
        [dialogSettings]="resolvedDialog()"
        [allowDragAndDrop]="options().allowDragAndDrop ?? allowDragAndDrop()"
        [showEmptyColumn]="options().showEmptyColumn ?? showEmptyColumn()"
        [constraintType]="resolvedConstraint()"
        (dragStop)="dragStop.emit($event)"
      >
        @if (cardTemplate(); as card) {
          <ng-template #cardSettingsTemplate let-data>
            <ng-container [ngTemplateOutlet]="card" [ngTemplateOutletContext]="{ $implicit: data }" />
          </ng-template>
        }
        @if (columnTemplate(); as column) {
          <ng-template #columnsTemplate let-data>
            <ng-container [ngTemplateOutlet]="column" [ngTemplateOutletContext]="{ $implicit: data }" />
          </ng-template>
        }
        @if (swimlaneTemplate(); as lane) {
          <ng-template #swimlaneSettingsTemplate let-data>
            <ng-container [ngTemplateOutlet]="lane" [ngTemplateOutletContext]="{ $implicit: data }" />
          </ng-template>
        }
        @if (dialogTemplate(); as dialog) {
          <ng-template #dialogSettingsTemplate let-data>
            <ng-container [ngTemplateOutlet]="dialog" [ngTemplateOutletContext]="{ $implicit: data }" />
          </ng-template>
        }
      </ejs-kanban>
    </app-motion-wrapper>
  `,
  styles: `:host { display: block; width: 100%; min-width: 0; }`,
})
export class SfKanbanComponent {
  readonly columns = input<readonly SfKanbanColumn[]>([]);
  readonly cards = input<readonly SfKanbanCard[]>([]);
  readonly height = input('420px');
  readonly allowDragAndDrop = input(true);
  readonly showEmptyColumn = input(true);
  /** Turns on the edit dialog. Field labels come from the Kanban locale, not this wrapper. */
  readonly dialogEditing = input(false);
  readonly dialogFields = input<readonly DialogFieldsModel[]>([]);
  readonly constraintType = input<ConstraintType>('Column');
  readonly cardTemplate = input<TemplateRef<unknown> | null>(null);
  readonly columnTemplate = input<TemplateRef<unknown> | null>(null);
  readonly swimlaneTemplate = input<TemplateRef<unknown> | null>(null);
  readonly dialogTemplate = input<TemplateRef<unknown> | null>(null);
  /** Layout widgets measure themselves, so the entrance motion stays off. */
  readonly motion = input<MotionInput>('none');
  readonly options = input<Partial<KanbanModel>>({});
  readonly dragStop = output<DragEventArgs>();

  protected readonly resolvedColumns = computed(() => {
    const template = this.columnTemplate();
    const columns = this.options().columns;
    const rows = columns
      ? columns
      : this.columns().map((column) => ({
          headerText: column.header,
          keyField: column.key,
          showItemCount: column.showItemCount ?? true,
          allowToggle: column.allowToggle ?? false,
          ...(column.minCount != null ? { minCount: column.minCount } : {}),
          ...(column.maxCount != null ? { maxCount: column.maxCount } : {}),
        }));
    // Kanban วาดหัวคอลัมน์จาก column.template เท่านั้น ไม่ได้อ่าน columnsTemplate ระดับกระดาน
    if (!template) return rows;
    return rows.map((column) => ({
      ...column,
      template: 'template' in column && column.template ? column.template : template,
    }));
  });

  protected readonly resolvedRows = computed(() => {
    if (this.options().dataSource) return this.options().dataSource as object[];
    return this.cards().map((card) => ({
      Id: card.id,
      Title: card.title,
      Status: card.status,
      Summary: card.summary ?? '',
      Tags: card.tags ?? '',
      Swimlane: card.swimlane ?? '',
      SwimlaneText: card.swimlaneText || card.swimlane || '',
    }));
  });

  protected readonly resolvedCards = computed(() => this.options().cardSettings ?? {
    headerField: 'Title',
    contentField: 'Summary',
    tagsField: 'Tags',
  });

  protected readonly resolvedSwimlane = computed(() => {
    const swimlane = this.options().swimlaneSettings;
    if (swimlane) return swimlane;
    const usesLane = this.cards().some((card) => Boolean(card.swimlane));
    if (!usesLane) return undefined;
    return {
      keyField: 'Swimlane',
      textField: 'SwimlaneText',
      showItemCount: true,
      allowDragAndDrop: true,
    };
  });

  protected readonly resolvedDialog = computed(() => {
    if (this.options().dialogSettings) return this.options().dialogSettings;
    if (!this.dialogEditing() && !this.dialogFields().length) return undefined;
    const fields = this.dialogFields();
    return { fields: fields.length ? [...fields] : DIALOG_FIELDS };
  });

  protected readonly resolvedConstraint = computed(() => {
    const fromOptions = this.options().constraintType;
    if (fromOptions) return fromOptions;
    const swimlane = this.resolvedSwimlane()?.keyField;
    if (swimlane && this.constraintType() === 'Swimlane') return 'Swimlane';
    return this.constraintType();
  });
}
