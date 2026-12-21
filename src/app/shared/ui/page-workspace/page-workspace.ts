import { ChangeDetectionStrategy, Component, input, model, output } from '@angular/core';
import {
  AsideNavItem,
  WorkspaceAsidebarComponent,
  WorkspaceAsideMode,
} from '../workspace-asidebar/workspace-asidebar';

@Component({
  selector: 'app-page-workspace',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [WorkspaceAsidebarComponent],
  template: `
    <section class="pw-shell">
      <div class="pw-head"><ng-content select="[head]" /></div>
      <div class="pw-kpi"><ng-content select="[kpi]" /></div>
      <div class="pw-tabs"><ng-content select="[tabs]" /></div>
      <div class="pw-notices"><ng-content select="[notices]" /></div>
      <app-workspace-asidebar
        [mode]="asideMode()"
        [asideTitle]="asideTitle()"
        [asideSubtitle]="asideSubtitle()"
        [asideWidth]="asideWidth()"
        [chromeOffset]="chromeOffset()"
        [lockViewport]="lockViewport()"
        [collapsible]="collapsible()"
        [defaultCollapsed]="defaultCollapsed()"
        [persistKey]="persistKey()"
        [navItems]="navItems()"
        [activeNavId]="activeNavId()"
        [(asideCollapsed)]="asideCollapsed"
        (activeNavChange)="activeNavChange.emit($event)"
      >
        <ng-content select="[main]" ngProjectAs="[main]" />
        <ng-content />
        <ng-content select="[aside]" ngProjectAs="[aside]" />
        <ng-content select="[asideActions]" ngProjectAs="[asideActions]" />
        <ng-content select="[asideFooter]" ngProjectAs="[asideFooter]" />
      </app-workspace-asidebar>
    </section>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .pw-shell { display: flex; flex-direction: column; gap: var(--space-4, var(--space-4)); min-width: 0; }
    .pw-head:empty,
    .pw-kpi:empty,
    .pw-tabs:empty,
    .pw-notices:empty,
    .pw-head:has(> :only-child:empty),
    .pw-kpi:has(> :only-child:empty),
    .pw-tabs:has(> :only-child:empty),
    .pw-notices:has(> :only-child:empty) { display: none; }
  `,
})
export class PageWorkspaceComponent {
  /** `split` is the older name for a right-hand aside. */
  readonly asideMode = input<WorkspaceAsideMode>('none');
  readonly asideTitle = input('');
  readonly asideSubtitle = input('');
  readonly asideWidth = input<number | string>(280);
  readonly chromeOffset = input('108px');
  readonly lockViewport = input(false);
  readonly collapsible = input(true);
  readonly defaultCollapsed = input(false);
  readonly persistKey = input('');
  readonly navItems = input<readonly AsideNavItem[]>([]);
  readonly activeNavId = input('');
  readonly asideCollapsed = model(false);
  readonly activeNavChange = output<string>();
}
