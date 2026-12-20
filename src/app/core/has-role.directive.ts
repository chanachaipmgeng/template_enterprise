import { Directive, TemplateRef, ViewContainerRef, effect, inject, input } from '@angular/core';
import { AccessRole, SessionService } from './session';

@Directive({
  selector: '[appHasRole]',
  standalone: true,
})
export class HasRoleDirective {
  private readonly templateRef = inject(TemplateRef<unknown>);
  private readonly viewContainer = inject(ViewContainerRef);
  private readonly session = inject(SessionService);
  private hasView = false;

  readonly appHasRole = input.required<AccessRole | readonly AccessRole[]>();

  constructor() {
    effect(() => {
      const raw = this.appHasRole();
      const roles = Array.isArray(raw) ? raw : [raw];
      const allowed = this.session.hasRole(roles);
      if (allowed && !this.hasView) {
        this.viewContainer.createEmbeddedView(this.templateRef);
        this.hasView = true;
      } else if (!allowed && this.hasView) {
        this.viewContainer.clear();
        this.hasView = false;
      }
    });
  }
}
