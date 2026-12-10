import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';

export interface SfCardOptions {
  title?: string;
  subtitle?: string;
  image?: string;
  imageAlt?: string;
  horizontal?: boolean;
  cssClass?: string;
  motion?: MotionInput;
}

/**
 * Generic Syncfusion `e-card`: header, title, subtitle, image, actions, horizontal layout.
 * `section-card` stays the shell panel (motion and status badge). `profile-card` stays the
 * identity surface. `kpi-stat` stays the metric tile. Those widgets keep their own markup.
 */
@Component({
  selector: 'app-sf-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MotionWrapperComponent],
  template: `
    <app-motion-wrapper [config]="options().motion ?? motion()" variant="none">
      <div [class]="cardClass()">
        @if (isHorizontal() && imageUrl(); as src) {
          <img [src]="src" [alt]="imageAltText()" />
        }
        <div class="sf-card-body" [class.e-card-stacked]="isHorizontal()">
          @if (!isHorizontal() && imageUrl(); as src) {
            <div class="e-card-image">
              <img [src]="src" [alt]="imageAltText()" />
            </div>
          }
          <div class="e-card-header">
            @if (titleText() || subtitleText()) {
              <div class="e-card-header-caption">
                @if (titleText()) {
                  <div class="e-card-header-title">{{ titleText() }}</div>
                }
                @if (subtitleText()) {
                  <div class="e-card-sub-title">{{ subtitleText() }}</div>
                }
              </div>
            }
            <ng-content select="[header]" />
          </div>
          <div class="e-card-content">
            <ng-content />
          </div>
          <div class="e-card-actions">
            <ng-content select="[actions]" />
          </div>
        </div>
      </div>
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: flex; flex-direction: column; min-width: 0; height: 100%; }
    .e-card { width: 100%; min-width: 0; }
    .sf-card-body { display: flex; flex-direction: column; min-width: 0; flex: 1 1 auto; }
    .e-card-image img,
    .e-card-horizontal > img {
      display: block;
      width: 100%;
      height: 160px;
      object-fit: cover;
    }
    .e-card-horizontal > img {
      width: auto;
      max-width: 42%;
      height: auto;
      align-self: stretch;
    }
    .e-card-header:not(:has(*)),
    .e-card-actions:not(:has(*)) {
      display: none;
    }
  `,
})
export class SfCardComponent {
  readonly title = input('');
  readonly subtitle = input('');
  readonly image = input('');
  readonly imageAlt = input('');
  readonly horizontal = input(false);
  readonly cssClass = input('');
  readonly motion = input<MotionInput>('none');
  readonly options = input<SfCardOptions>({});

  protected readonly titleText = computed(() => this.options().title ?? this.title());
  protected readonly subtitleText = computed(() => this.options().subtitle ?? this.subtitle());
  protected readonly isHorizontal = computed(() => this.options().horizontal ?? this.horizontal());
  protected readonly imageUrl = computed(() => (this.options().image ?? this.image()).trim());
  protected readonly imageAltText = computed(() => this.options().imageAlt ?? this.imageAlt());

  protected readonly cardClass = computed(() => {
    const parts = ['e-card'];
    if (this.isHorizontal()) parts.push('e-card-horizontal');
    const extra = this.options().cssClass ?? this.cssClass();
    if (extra) parts.push(extra);
    return parts.join(' ');
  });
}
