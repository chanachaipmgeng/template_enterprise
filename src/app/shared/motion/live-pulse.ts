import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type LivePulseTone = 'success' | 'primary' | 'warning' | 'danger' | 'info';

@Component({
  selector: 'app-live-pulse',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="live-pulse" [attr.data-tone]="tone()">
      <span class="live-pulse__dot" aria-hidden="true"></span>
      @if (label()) {
        <span class="live-pulse__label">{{ label() }}</span>
      }
    </span>
  `,
  styles: `
    :host { display: inline-flex; align-items: center; }
    .live-pulse { display: inline-flex; align-items: center; gap: var(--space-2); font-size: var(--text-sm); font-weight: 600; color: var(--ink); }
    .live-pulse__dot { position: relative; width: 8px; height: 8px; border-radius: var(--radius-pill); background: var(--pulse-color, var(--good)); }
    .live-pulse__dot::after {
      content: '';
      position: absolute;
      inset: -3px;
      border-radius: var(--radius-pill);
      background: var(--pulse-color, var(--good));
      opacity: 0.45;
      animation: liveSonar 2.1s cubic-bezier(0.22, 1, 0.36, 1) infinite;
    }
    .live-pulse[data-tone='primary'] { --pulse-color: var(--primary-bright, #3b60dc); }
    .live-pulse[data-tone='success'] { --pulse-color: var(--good); }
    .live-pulse[data-tone='warning'] { --pulse-color: var(--copper); }
    .live-pulse[data-tone='danger'] { --pulse-color: var(--bad); }
    .live-pulse[data-tone='info'] { --pulse-color: #38bdf8; }
    @keyframes liveSonar {
      0% { transform: scale(0.8); opacity: 0.55; }
      70% { transform: scale(2.1); opacity: 0; }
      100% { transform: scale(2.1); opacity: 0; }
    }
    @media (prefers-reduced-motion: reduce) {
      :host-context(html:not([data-motion='full'])) .live-pulse__dot::after { animation: none; }
    }
    :host-context(html[data-motion='reduce']) .live-pulse__dot::after { animation: none; }
  `,
})
export class LivePulseComponent {
  readonly tone = input<LivePulseTone>('success');
  readonly label = input<string>('');
}
