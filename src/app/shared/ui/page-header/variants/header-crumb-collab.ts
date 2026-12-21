import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { BreadcrumbItem } from '../../breadcrumb/breadcrumb';
import { PersonAvatarComponent } from '../../person-avatar/person-avatar';
import { HeaderActionsComponent } from '../header-actions';
import { HeaderCrumbsComponent } from '../header-crumbs';
import { HeaderAction, HeaderActionEvent, HeaderPerson, overflowCount } from '../header-model';

/** Breadcrumb with collaborators and share actions on top, then title, description and page actions. */
@Component({
  selector: 'app-header-crumb-collab',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HeaderActionsComponent, HeaderCrumbsComponent, PersonAvatarComponent],
  template: `
    <header class="ui-header-bar">
      <div class="ui-header-row">
        <app-header-crumbs [items]="crumbs()" />
        <div class="ui-header-group">
          @if (people().length) {
            <ul class="hcc-people" [attr.aria-label]="peopleLabel()">
              @for (person of shown(); track person.id) {
                <li><app-person-avatar [personId]="person.id" [name]="person.name" size="sm" /></li>
              }
              @if (hidden() > 0) {
                <li class="hcc-more" [attr.title]="hidden() + ' +'">+{{ hidden() }}</li>
              }
            </ul>
          }
          <app-header-actions [actions]="topActions()" (action)="action.emit($event)" />
        </div>
      </div>
      <div class="ui-header-row">
        <div class="hcc-copy">
          <h2 class="ui-header-title">{{ title() }}</h2>
          @if (description()) {
            <p class="ui-header-sub">{{ description() }}</p>
          }
        </div>
        <app-header-actions [actions]="actions()" (action)="action.emit($event)" />
      </div>
    </header>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .hcc-copy { display: grid; gap: var(--space-1); min-width: 0; flex: 1 1 20rem; }
    .hcc-people { display: flex; margin: 0; padding: 0; list-style: none; }
    .hcc-people li { margin-inline-start: calc(var(--space-2) * -1); border-radius: 50%; box-shadow: 0 0 0 2px var(--surface-glass-strong); }
    .hcc-people li:first-child { margin-inline-start: 0; }
    .hcc-more {
      display: grid;
      place-items: center;
      min-width: 28px;
      height: 28px;
      padding: 0 var(--space-1-5);
      border-radius: var(--radius-pill);
      background: color-mix(in oklab, var(--primary) 18%, var(--surface-glass-strong));
      font-size: var(--text-xs);
      font-weight: 700;
    }
  `,
})
export class HeaderCrumbCollabComponent {
  readonly crumbs = input<readonly BreadcrumbItem[]>([]);
  readonly people = input<readonly HeaderPerson[]>([]);
  /** How many avatars show before the "+N" chip. */
  readonly maxPeople = input(3);
  /** Share, message and more buttons beside the avatars. */
  readonly topActions = input<readonly HeaderAction[]>([]);
  readonly title = input('');
  readonly description = input('');
  readonly actions = input<readonly HeaderAction[]>([]);
  readonly action = output<HeaderActionEvent>();

  protected readonly shown = computed(() => this.people().slice(0, this.maxPeople()));
  protected readonly hidden = computed(() => overflowCount(this.people().length, this.maxPeople()));
  protected readonly peopleLabel = computed(() => {
    localeSignal();
    return t('headerPeople');
  });
}