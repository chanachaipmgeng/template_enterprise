import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { setLocale } from '../../../core/i18n';
import { ToggleCardComponent, type ToggleCardChange } from './toggle-card';

@Component({
  imports: [ToggleCardComponent],
  template: `
    <app-toggle-card
      itemId="pages"
      label="หน้าเพิ่มเติม"
      description="เล่าเรื่องได้มากขึ้น"
      value="+฿18,000"
      icon="doc"
      [selected]="on()"
      [disabled]="off()"
      (toggled)="events.push($event)"
    />
  `,
})
class Host {
  on = signal(false);
  off = signal(false);
  events: ToggleCardChange[] = [];
}

describe('ToggleCardComponent', () => {
  beforeEach(() => setLocale('th'));
  afterEach(() => setLocale('th'));

  function render() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const button = (fixture.nativeElement as HTMLElement).querySelector('button')!;
    return { fixture, button };
  }

  it('is a native toggle button that names its state in text', () => {
    const { fixture, button } = render();
    expect(button.type).toBe('button');
    expect(button.getAttribute('aria-pressed')).toBe('false');
    expect(button.textContent).toContain('ไม่ได้เลือก');
    expect(button.textContent).toContain('+฿18,000');

    fixture.componentInstance.on.set(true);
    fixture.detectChanges();
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(button.textContent).toContain('เลือกแล้ว');
    expect(button.classList.contains('is-on')).toBe(true);
  });

  it('asks for the opposite state and leaves the answer to the page', () => {
    const { fixture, button } = render();
    button.click();
    expect(fixture.componentInstance.events).toEqual([{ id: 'pages', selected: true }]);
    expect(button.getAttribute('aria-pressed')).toBe('false');

    fixture.componentInstance.on.set(true);
    fixture.detectChanges();
    button.click();
    expect(fixture.componentInstance.events[1]).toEqual({ id: 'pages', selected: false });
  });

  it('does nothing when disabled', () => {
    const { fixture, button } = render();
    fixture.componentInstance.off.set(true);
    fixture.detectChanges();
    expect(button.disabled).toBe(true);
    button.click();
    expect(fixture.componentInstance.events.length).toBe(0);
  });

  it('speaks English when the page does', () => {
    setLocale('en');
    const { button } = render();
    expect(button.textContent).toContain('Not selected');
  });
});
