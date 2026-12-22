import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { localeSignal, t } from '../../../core/i18n';

export interface BreadcrumbItem {
  label: string;
  route?: string;
}

@Component({
  selector: 'app-breadcrumb',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <nav class="crumb" [attr.aria-label]="label()">
      <ol>
        @for (item of items(); track item.label; let last = $last) {
          <li>
            @if (item.route && !last) {
              <a [routerLink]="item.route">{{ item.label }}</a>
            } @else {
              <span [attr.aria-current]="last ? 'page' : null">{{ item.label }}</span>
            }
          </li>
        }
      </ol>
    </nav>
  `,
  styles: `
    .crumb ol {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-1-5);
      list-style: none;
      margin: 0;
      padding: 0;
      font-size: var(--text-sm, 12px);
    }
    .crumb li { display: inline-flex; align-items: center; gap: var(--space-1-5); }
    .crumb li:not(:last-child)::after { content: '/'; opacity: 0.7; }
    a {
      color: inherit;
      text-decoration: none;
      transition: color var(--ui-dur) var(--ui-ease);
    }
    a:hover { color: var(--primary-bright); text-decoration: underline; }
  `,
})
export class BreadcrumbComponent {
  protected readonly label = computed(() => (localeSignal(), t('headerCrumbs')));
  readonly items = input<readonly BreadcrumbItem[]>([]);
}
