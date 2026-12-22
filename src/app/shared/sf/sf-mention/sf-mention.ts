import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import {
  MentionComponent,
  MentionModule,
  type FieldSettingsModel,
  type MentionModel,
  type SelectEventArgs,
} from '@syncfusion/ej2-angular-dropdowns';
import type { Query } from '@syncfusion/ej2-data';
import { SfListData, applySfModel, sfFields, sfModelExtra, sfOption } from '../sf-options';

export type SfMentionOptions = Partial<MentionModel> & {
  /** Folded into `fields.groupBy` when `options.fields` is omitted. */
  groupBy?: string;
};

const BOUND = [
  'target',
  'dataSource',
  'fields',
  'mentionChar',
  'itemTemplate',
  'displayTemplate',
  'highlight',
  'minLength',
  'suggestionCount',
  'showMentionChar',
  'allowSpaces',
  'query',
  'groupBy',
] as const;

@Component({
  selector: 'app-sf-mention',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MentionModule],
  template: `
    <ng-content />
    @if (liveTarget(); as target) {
      <ejs-mention
        [target]="target"
        [dataSource]="view().dataSource"
        [fields]="view().fields"
        [mentionChar]="view().mentionChar"
        [highlight]="view().highlight"
        [minLength]="view().minLength"
        [suggestionCount]="view().suggestionCount"
        [showMentionChar]="view().showMentionChar"
        [allowSpaces]="view().allowSpaces"
        [query]="view().query"
        (select)="select.emit($event)"
      />
    }
  `,
  styles: `
    :host { display: block; width: 100%; }
  `,
})
export class SfMentionComponent {
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly control = viewChild(MentionComponent);
  private readonly viewReady = signal(false);
  private readonly discovered = signal<HTMLElement | null>(null);

  /** CSS selector or element. When empty, the first textarea, input, or contenteditable inside the host is used. */
  readonly target = input<HTMLElement | string | undefined>(undefined);
  readonly data = input<SfListData>([]);
  readonly fields = input<FieldSettingsModel>({ text: 'text', value: 'id' });
  readonly mentionChar = input('@');
  readonly itemTemplate = input<string | undefined>(undefined);
  readonly displayTemplate = input<string | undefined>(undefined);
  readonly highlight = input(false);
  readonly minLength = input(0);
  readonly suggestionCount = input(25);
  readonly showMentionChar = input(false);
  readonly allowSpaces = input(false);
  readonly groupBy = input<string | undefined>(undefined);
  readonly query = input<Query | undefined>(undefined);
  readonly options = input<SfMentionOptions>({});
  readonly select = output<SelectEventArgs>();

  protected readonly view = computed(() => {
    const options = this.options();
    const pick = <T>(key: string, fallback: T): T => sfOption(options, key, fallback);
    return {
      dataSource: pick('dataSource', this.data()),
      fields: sfFields(this.fields(), options, this.groupBy()),
      mentionChar: pick('mentionChar', this.mentionChar()),
      itemTemplate: pick('itemTemplate', this.itemTemplate() ?? null),
      displayTemplate: pick('displayTemplate', this.displayTemplate() ?? null),
      highlight: pick('highlight', this.highlight()),
      minLength: pick('minLength', this.minLength()),
      suggestionCount: pick('suggestionCount', this.suggestionCount()),
      showMentionChar: pick('showMentionChar', this.showMentionChar()),
      allowSpaces: pick('allowSpaces', this.allowSpaces()),
      query: pick('query', this.query()),
    };
  });

  protected readonly liveTarget = computed(() => {
    const explicit = sfOption(this.options(), 'target', this.target() ?? null);
    return explicit || this.discovered();
  });

  constructor() {
    afterNextRender(() => this.viewReady.set(true));
    effect(() => {
      if (!this.viewReady()) return;
      const explicit = sfOption(this.options(), 'target', this.target() ?? null);
      if (explicit) {
        this.discovered.set(null);
        return;
      }
      const found = this.host.nativeElement.querySelector('textarea, input, [contenteditable]');
      this.discovered.set(found instanceof HTMLElement ? found : null);
    });
    effect(() => {
      const control = this.control();
      applySfModel(control, sfModelExtra(this.options(), BOUND));
      // Do not bind null templates in the template — Syncfusion reads .elementRef on null.
      if (!control?.element) return;
      const view = this.view();
      const templates: Record<string, unknown> = {};
      if (view.itemTemplate) templates['itemTemplate'] = view.itemTemplate;
      if (view.displayTemplate) templates['displayTemplate'] = view.displayTemplate;
      if (Object.keys(templates).length) {
        control.setProperties(templates, true);
      }
    });
  }
}
