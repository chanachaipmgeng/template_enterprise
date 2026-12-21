import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, TemplateRef, input, output } from '@angular/core';
import { MessageModule } from '@syncfusion/ej2-angular-notifications';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';

export type SfMessageSeverity = 'Normal' | 'Info' | 'Success' | 'Warning' | 'Error';
export type SfMessageVariant = 'Text' | 'Outlined' | 'Filled';

export interface SfMessageOptions {
  severity?: SfMessageSeverity;
  variant?: SfMessageVariant;
  showIcon?: boolean;
  dismissible?: boolean;
  compact?: boolean;
  cssClass?: string;
  motion?: MotionInput;
}

@Component({
  selector: 'app-sf-message',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MessageModule, MotionWrapperComponent, NgTemplateOutlet],
  template: `
    <app-motion-wrapper [config]="options().motion" variant="slide-in" [refreshKey]="refreshKey()">
      <ejs-message
        [severity]="resolvedSeverity()"
        [variant]="resolvedVariant()"
        [showIcon]="options().showIcon ?? showIcon()"
        [showCloseIcon]="options().dismissible ?? dismissible()"
        [cssClass]="computedCssClass()"
        (closed)="closed.emit()"
      >
        <ng-template #content>
          @if (contentTemplate(); as custom) {
            <ng-container [ngTemplateOutlet]="custom" />
          } @else if (bodyText()) {
            <span class="sf-msg__text" [innerHTML]="bodyText()"></span>
          }
          <ng-content />
        </ng-template>
      </ejs-message>
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: block; }
    :host ::ng-deep .sf-msg--compact.e-message {
      padding: var(--space-1-5) var(--space-3);
      font-size: var(--text-sm);
    }
  `,
})
export class SfMessageComponent {
  readonly content = input('');
  /** Rich body. When set, it replaces the `content` string. Projected nodes still render. */
  readonly contentTemplate = input<TemplateRef<unknown> | null>(null);
  readonly severity = input<SfMessageSeverity>('Info');
  readonly variant = input<SfMessageVariant>('Filled');
  readonly showIcon = input(true);
  readonly dismissible = input(false);
  readonly compact = input(false);
  readonly cssClass = input('');
  readonly options = input<SfMessageOptions>({});
  readonly closed = output<void>();

  protected refreshKey(): string {
    return `${this.content()}:${this.contentTemplate() ? 1 : 0}`;
  }

  /** Named apart from the `#content` template ref, which shadows this input in the template. */
  protected bodyText(): string {
    return this.content();
  }

  protected resolvedSeverity(): SfMessageSeverity {
    return this.options().severity ?? this.severity();
  }

  protected resolvedVariant(): SfMessageVariant {
    return this.options().variant ?? this.variant();
  }

  protected computedCssClass(): string {
    const parts: string[] = [];
    if (this.options().compact ?? this.compact()) {
      parts.push('sf-msg--compact');
    }
    const extra = this.options().cssClass ?? this.cssClass();
    if (extra) parts.push(extra);
    return parts.join(' ');
  }
}
