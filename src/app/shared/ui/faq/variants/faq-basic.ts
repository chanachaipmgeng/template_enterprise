import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { FaqListComponent } from '../faq-list';
import type { FaqItem } from '../faq-model';
import { SAMPLE_FAQ } from '../faq-samples';

/** Plain FAQ: a heading and a numbered accordion where opening one question closes the others. */
@Component({
  selector: 'app-faq-basic',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FaqListComponent],
  template: `
    <section class="fb" [attr.aria-label]="title()">
      <header class="fb-head">
        <h2 class="fb-title">{{ title() }}</h2>
        @if (lead()) {
          <p class="fb-lead">{{ lead() }}</p>
        }
      </header>
      <app-faq-list [items]="items()" [(openIds)]="openIds" [numbered]="numbered()" />
    </section>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .fb { display: grid; gap: var(--space-4); max-width: 48rem; margin-inline: auto; }
    .fb-head { display: grid; gap: var(--space-1); text-align: center; }
    .fb-title { margin: 0; font-size: var(--text-2xl, var(--text-xl)); }
    .fb-lead { margin: 0; color: var(--muted); }
  `,
})
export class FaqBasicComponent {
  readonly items = input<readonly FaqItem[]>(SAMPLE_FAQ.slice(0, 6));
  readonly title = input('คำถามที่พบบ่อย');
  readonly lead = input('คำตอบสำหรับเรื่องที่ทีมช่วยเหลือถูกถามบ่อยที่สุด');
  readonly numbered = input(true);

  protected readonly openIds = signal<readonly string[]>([SAMPLE_FAQ[0].id]);
}
