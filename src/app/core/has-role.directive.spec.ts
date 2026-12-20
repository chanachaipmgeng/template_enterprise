import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { HasRoleDirective } from './has-role.directive';
import { SessionService } from './session';

@Component({
  standalone: true,
  imports: [HasRoleDirective],
  template: `<button *appHasRole="roles" type="button">สร้าง</button>`,
})
class HostComponent {
  readonly roles = ['admin', 'lead'] as const;
}

describe('HasRoleDirective', () => {
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ imports: [HostComponent] });
  });

  it('shows the host for an editor role', () => {
    TestBed.inject(SessionService).signInDemo('lead');
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('สร้าง');
  });

  it('hides the host for a member', () => {
    TestBed.inject(SessionService).signInDemo('member');
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).not.toContain('สร้าง');
  });
});
