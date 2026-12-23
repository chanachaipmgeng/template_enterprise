import {
  ChangeDetectionStrategy,
  Component,
  afterNextRender,
  computed,
  effect,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { DataManager, Predicate, Query } from '@syncfusion/ej2-data';
import {
  ChangeEventArgs,
  ColumnsModel,
  DisplayMode,
  QueryBuilderComponent,
  QueryBuilderModel,
  QueryBuilderModule,
  QueryLibraryService,
  RuleChangeEventArgs,
  RuleModel,
  ShowButtonsModel,
  SortDirection,
} from '@syncfusion/ej2-angular-querybuilder';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { registerSfFormsThai } from '../sf-forms-l10n';

export interface SfQueryOperator {
  key: string;
  value: string;
}

/** Field name, or `*` for every column that does not set its own operators. */
export type SfQueryOperatorMap = { readonly [field: string]: readonly SfQueryOperator[] };

/** Column `ruleTemplate`: a markup string or a Syncfusion template function. */
export type SfRuleTemplate = NonNullable<ColumnsModel['ruleTemplate']>;

export interface SfQueryBuilderOptions extends Partial<QueryBuilderModel> {
  motion?: MotionInput;
}

/**
 * Opt-in QueryLibrary. `getMongoQuery`, parameterized SQL, and `setMongoQuery` need it.
 * `getSqlFromRules` and `getPredicate` work without it.
 */
export const SF_QUERY_BUILDER_LIBRARY_PROVIDERS = [QueryLibraryService];

const EMPTY_RULE: RuleModel = { condition: 'and', rules: [] };
const EMPTY_DATA: object[] = [];
const DEFAULT_SHOW_BUTTONS: ShowButtonsModel = {
  ruleDelete: true,
  groupInsert: true,
  groupDelete: true,
};
const MODEL_KEYS = ['fieldModel', 'operatorModel', 'valueModel', 'headerTemplate'] as const;

@Component({
  selector: 'app-sf-query-builder',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [QueryBuilderModule, MotionWrapperComponent],
  template: `
    <app-motion-wrapper [config]="options().motion ?? motion()" variant="fade-up">
      <ejs-querybuilder
        #builder
        [columns]="boundColumns()"
        [rule]="boundRule()"
        [dataSource]="boundData()"
        [width]="view().width"
        [height]="view().height"
        [cssClass]="view().cssClass"
        [locale]="view().locale"
        [separator]="view().separator"
        [displayMode]="view().displayMode"
        [fieldMode]="view().fieldMode"
        [sortDirection]="view().sortDirection"
        [summaryView]="view().summaryView"
        [allowValidation]="view().allowValidation"
        [readonly]="view().isReadOnly"
        [matchCase]="view().matchCase"
        [maxGroupCount]="view().maxGroupCount"
        [enableNotCondition]="view().enableNotCondition"
        [allowDragAndDrop]="view().allowDragAndDrop"
        [showButtons]="view().showButtons"
        [immediateModeDelay]="view().immediateModeDelay"
        [enableSeparateConnector]="view().enableSeparateConnector"
        [enablePersistence]="view().enablePersistence"
        [enableRtl]="view().enableRtl"
        [autoSelectField]="view().autoSelectField"
        [autoSelectOperator]="view().autoSelectOperator"
        [addRuleToNewGroups]="view().addRuleToNewGroups"
        (ruleChange)="onRuleChange($event)"
        (change)="onQueryChange($event)"
        (created)="onCreated($event)"
      />
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: block; width: 100%; min-width: 0; }
  `,
})
export class SfQueryBuilderComponent {
  readonly columns = input<ColumnsModel[]>([]);
  readonly rule = input<RuleModel | null>(null);
  readonly dataSource = input<object[] | DataManager | null>(null);
  readonly operators = input<SfQueryOperatorMap>({});
  /** Applied to columns that do not set `ruleTemplate`. Value templates stay on `columns[].template`. */
  readonly ruleTemplate = input<SfRuleTemplate | null>(null);
  readonly displayMode = input<DisplayMode>('Horizontal');
  readonly summaryView = input(false);
  readonly allowValidation = input(false);
  readonly readOnly = input(false);
  readonly matchCase = input(false);
  readonly width = input('100%');
  readonly cssClass = input('');
  readonly locale = input('th');
  readonly motion = input<MotionInput>(undefined);
  readonly options = input<SfQueryBuilderOptions>({});

  readonly ruleChange = output<RuleModel>();
  /** Fires once Syncfusion has rendered; reading SQL or Mongo output before this logs module warnings. */
  readonly ready = output<void>();
  readonly changed = output<ChangeEventArgs>();
  /** Predicate for an SfGrid / DataManager filter. Null when the rule set is incomplete. */
  readonly predicateChange = output<Predicate | null>();

  private readonly builder = viewChild<QueryBuilderComponent>('builder');
  private readonly alive = signal(false);

  protected readonly boundColumns = computed(() =>
    mergeColumns(this.options().columns ?? this.columns(), this.operators(), this.ruleTemplate()),
  );
  protected readonly boundRule = computed(() => this.options().rule ?? this.rule() ?? EMPTY_RULE);
  protected readonly boundData = computed(() => this.options().dataSource ?? this.dataSource() ?? EMPTY_DATA);

  protected readonly view = computed(() => {
    const opt = this.options();
    return {
      width: opt.width ?? this.width(),
      height: opt.height ?? 'auto',
      cssClass: opt.cssClass ?? this.cssClass(),
      locale: opt.locale ?? this.locale(),
      separator: opt.separator ?? '',
      displayMode: opt.displayMode ?? this.displayMode(),
      fieldMode: opt.fieldMode ?? 'Default',
      sortDirection: (opt.sortDirection ?? 'Default') as SortDirection,
      summaryView: opt.summaryView ?? this.summaryView(),
      allowValidation: opt.allowValidation ?? this.allowValidation(),
      isReadOnly: opt.readonly ?? this.readOnly(),
      matchCase: opt.matchCase ?? this.matchCase(),
      maxGroupCount: opt.maxGroupCount ?? 5,
      enableNotCondition: opt.enableNotCondition ?? false,
      allowDragAndDrop: opt.allowDragAndDrop ?? false,
      showButtons: opt.showButtons ?? DEFAULT_SHOW_BUTTONS,
      immediateModeDelay: opt.immediateModeDelay ?? 0,
      enableSeparateConnector: opt.enableSeparateConnector ?? false,
      enablePersistence: opt.enablePersistence ?? false,
      enableRtl: opt.enableRtl ?? false,
      autoSelectField: opt.autoSelectField ?? false,
      autoSelectOperator: opt.autoSelectOperator ?? true,
      addRuleToNewGroups: opt.addRuleToNewGroups ?? true,
    };
  });

  constructor() {
    registerSfFormsThai();
    effect(() => {
      if (!this.alive()) return;
      const inst = this.builder();
      if (!inst) return;
      const extra = this.options();
      const target = inst as unknown as { [key: string]: unknown };
      for (const key of MODEL_KEYS) {
        const value = extra[key];
        if (value !== undefined) target[key] = value;
      }
    });
    afterNextRender(() => {
      const rule = this.getRules();
      if (!rule) return;
      this.predicateChange.emit(this.getPredicate(rule));
    });
  }

  getRules(): RuleModel | null {
    const inst = this.builder();
    if (!inst) return null;
    return inst.getRules();
  }

  getValidRules(rule?: RuleModel): RuleModel | null {
    const inst = this.builder();
    if (!inst) return null;
    return inst.getValidRules(rule);
  }

  setRules(rule: RuleModel): void {
    this.builder()?.setRules(rule);
  }

  reset(): void {
    this.setRules({ condition: 'and', rules: [] });
  }

  getSqlFromRules(rule?: RuleModel, allowEscape?: boolean, sqlLocale?: boolean): string {
    const inst = this.builder();
    if (!inst) return '';
    try {
      return inst.getSqlFromRules(rule, allowEscape, sqlLocale);
    } catch {
      // Before the first render Syncfusion has no operator table yet.
      return '';
    }
  }

  /** Requires `SF_QUERY_BUILDER_LIBRARY_PROVIDERS` on the caller. Returns `''` without that provider. */
  getMongoQuery(rule?: RuleModel): string {
    const inst = this.builder();
    if (!inst) return '';
    try {
      return inst.getMongoQuery(rule) ?? '';
    } catch {
      return '';
    }
  }

  /** Predicate to filter an SfGrid through DataManager. Null when rules are incomplete. */
  getPredicate(rule?: RuleModel): Predicate | null {
    const inst = this.builder();
    if (!inst) return null;
    try {
      const source = rule ?? inst.getValidRules();
      const valid = inst.getValidRules(source);
      if (!valid?.rules?.length) return null;
      return inst.getPredicate(valid) ?? null;
    } catch {
      return null;
    }
  }

  /** Local DataManager query for the current rules. Pass the result to `DataManager.executeLocal`. */
  getDataManagerQuery(rule?: RuleModel): Query | null {
    const inst = this.builder();
    if (!inst) return null;
    try {
      const source = rule ?? inst.getValidRules();
      return inst.getDataManagerQuery(source);
    } catch {
      return null;
    }
  }

  protected onCreated(event: Event): void {
    this.alive.set(true);
    const handler = this.options().created;
    if (typeof handler === 'function') handler(event);
    this.ready.emit();
  }

  protected onRuleChange(args: RuleChangeEventArgs): void {
    const handler = this.options().ruleChange;
    if (typeof handler === 'function') handler(args);
    this.ruleChange.emit(args.rule);
    this.predicateChange.emit(this.getPredicate(args.rule));
  }

  protected onQueryChange(args: ChangeEventArgs): void {
    const handler = this.options().change;
    if (typeof handler === 'function') handler(args);
    this.changed.emit(args);
  }
}

function mergeColumns(
  columns: readonly ColumnsModel[],
  operators: SfQueryOperatorMap,
  ruleTemplate: SfRuleTemplate | null,
): ColumnsModel[] {
  return columns.map((column) => {
    const field = column.field ?? '';
    const fieldOperators = operators[field] ?? operators['*'];
    const next: ColumnsModel = { ...column };
    if (!next.operators && fieldOperators) {
      next.operators = fieldOperators.map((item) => ({ key: item.key, value: item.value }));
    }
    if (next.ruleTemplate == null && ruleTemplate != null) next.ruleTemplate = ruleTemplate;
    return next;
  });
}
