import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { SfButtonComponent } from '../../../sf/sf-button/sf-button';
import { FaqListComponent } from '../faq-list';
import type { FaqItem } from '../faq-model';
import { SAMPLE_FAQ } from '../faq-samples';

/**
 * FAQ in two columns for a page with many short questions. Answers open independently, and one button expands
 * or collapses them all (its label always names the next action). On a phone the columns stack into one.
 */
@Component({
  selector: 'app-faq-columns',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FaqListComponent, SfButtonComponent],
  template: `
    <section class="fcl" [attr.aria-label]="title()">
      <header class="fcl-head">
        <div class="fcl-copy">
          <h2 class="fcl-title">{{ title() }}</h2>
          @if (lead()) {
            <p class="fcl-lead">{{ lead() }}</p>
          }
        </div>
        <app-sf-button [content]="allOpen() ? copy().collapse : copy().expand" [stateMotion]="true" (clicked)="toggleAll()" />
      </header>
      <app-faq-list [items]="items()" [(openIds)]="openIds" [multi]="true" [columns]="2" />
    </section>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .fcl { display: grid; gap: var(--space-4); }
    .fcl-head { display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: var(--space-3); }
    .fcl-copy { display: grid; gap: var(--space-1); }
    .fcl-title { margin: 0; font-size: var(--text-2xl, var(--text-xl)); }
    .fcl-lead { margin: 0; color: var(--muted); }
  `,
})
export class FaqColumnsComponent {
  readonly items = input<readonly FaqItem[]>(SAMPLE_FAQ);
  readonly title = input('ทุกคำถามในหน้าเดียว');
  readonly lead = input('เปิดทีละข้อหรือขยายทั้งหมดเพื่อไล่อ่านต่อเนื่อง');

  protected readonly openIds = signal<readonly string[]>([]);
  protected readonly allOpen = computed(() => this.items().length > 0 && this.openIds().length >= this.items().length);
  protected readonly copy = computed(() => (localeSignal(), { expand: t('faqExpandAll'), collapse: t('faqCollapseAll') }));

  protected toggleAll(): void {
    this.openIds.set(this.allOpen() ? [] : this.items().map((item) => item.id));
  }
}
