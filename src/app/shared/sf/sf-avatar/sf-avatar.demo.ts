import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import {
  SfAvatarComponent,
  type SfAvatarBadge,
  type SfAvatarOptions,
  type SfAvatarShape,
  type SfAvatarSize,
} from './sf-avatar';

const SIZES = ['xsmall', 'small', 'medium', 'large', 'xlarge'] as const;
const SHAPES = ['circle', 'square'] as const;

const PORTRAIT =
  'data:image/svg+xml;charset=UTF-8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128"><rect width="128" height="128" fill="#3154cc"/><text x="64" y="78" text-anchor="middle" fill="#fff" font-size="48" font-family="sans-serif">\u0e21</text></svg>',
  );

const COUNT_BADGE: SfAvatarBadge = { text: '2', tone: 'primary' };

@Component({
  selector: 'app-catalog-avatar-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfAvatarComponent],
  template: `
    <div class="row">
      <app-sf-avatar
        initials="กข"
        alt="ตัวอักษรย่อ"
        [size]="size()"
        [shape]="shape()"
        [badge]="countBadge"
        [options]="options()"
        motion="none"
      />
      <app-sf-avatar icon="e-icons e-user" shape="circle" size="large" alt="ไอคอน" motion="none" />
      <app-sf-avatar
        [image]="portrait"
        initials="มด"
        shape="circle"
        size="xlarge"
        alt="รูป"
        [badge]="onlineBadge"
        motion="none"
      />
      <app-sf-avatar initials="สม" shape="square" size="large" alt="สี่เหลี่ยม" [badge]="countBadge" motion="none" />
    </div>
  `,
  styles: `
    .row { display: flex; flex-wrap: wrap; align-items: center; gap: 16px; }
  `,
})
export class AvatarCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext);
  protected readonly portrait = PORTRAIT;
  protected readonly countBadge = COUNT_BADGE;
  protected readonly onlineBadge: SfAvatarBadge = { dot: true, tone: 'success' };
  protected readonly options = computed(() => this.ctx.options() as SfAvatarOptions);
  protected readonly size = computed(() => oneOf(this.ctx.pick('size'), SIZES, 'medium'));
  protected readonly shape = computed(() => oneOf(this.ctx.pick('shape'), SHAPES, 'square'));
}

function oneOf<T extends string>(value: string | number | boolean, allowed: readonly T[], fallback: T): T {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value) ? (value as T) : fallback;
}
