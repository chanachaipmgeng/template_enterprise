import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';

export interface SfSankeyNode {
  id: string;
  label?: string;
}

export interface SfSankeyLink {
  source: string;
  target: string;
  value: number;
}

export type SfSankeyLinkColor = 'source' | 'target' | 'fixed';

/**
 * `@syncfusion/ej2-angular-charts` 32.2.9 does not export a Sankey component.
 * No other installed `@syncfusion/ej2-angular-*` 32.2 package does either.
 * The inputs below are the stable surface for when a 32.2 build ships one.
 */
export const SF_SANKEY_GAP = {
  package: '@syncfusion/ej2-angular-charts',
  checkedVersion: '32.2.9',
  summary: 'Sankey is not in the installed Syncfusion 32.2 packages.',
  searched: 'node_modules/@syncfusion declaration files and package manifests',
} as const;

@Component({
  selector: 'app-sf-sankey',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MotionWrapperComponent],
  template: `
    <app-motion-wrapper [config]="motion()" variant="none">
      <div class="sf-sankey-gap" role="note" [attr.data-package]="gap.package" [attr.data-version]="gap.checkedVersion">
        <p>{{ gap.summary }}</p>
        <p>{{ nodes().length }} / {{ links().length }}</p>
      </div>
    </app-motion-wrapper>
  `,
  styles: `
    :host { display: block; width: 100%; min-width: 0; }
    .sf-sankey-gap {
      min-height: 160px;
      display: grid;
      align-content: center;
      gap: var(--space-1-5);
      padding: var(--space-4);
      border: 1px dashed var(--border, rgba(148, 163, 184, 0.5));
      border-radius: var(--radius-sm);
    }
    .sf-sankey-gap p { margin: 0; font: 13px/1.4 Sarabun, Tahoma, sans-serif; }
  `,
})
export class SfSankeyComponent {
  protected readonly gap = SF_SANKEY_GAP;

  readonly nodes = input<readonly SfSankeyNode[]>([]);
  readonly links = input<readonly SfSankeyLink[]>([]);
  readonly nodeWidth = input(16);
  readonly nodePadding = input(12);
  readonly linkColor = input<SfSankeyLinkColor>('source');
  readonly height = input('320px');
  readonly motion = input<MotionInput>('none');
  readonly options = input<Record<string, unknown>>({});
}
