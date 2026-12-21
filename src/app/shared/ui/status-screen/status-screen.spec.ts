import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { parseStatusLayout, StatusLayout, StatusScreenComponent } from './status-screen';

@Component({
  imports: [StatusScreenComponent],
  template: `<app-status-screen title="Test" [defaultLayout]="fallback" />`,
})
class HostComponent {
  fallback: StatusLayout = 'highlights';
}

describe('StatusScreenComponent', () => {
  function render(layout: string | null): HTMLElement {
    const queryParamMap = convertToParamMap(layout ? { layout } : {});
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { queryParamMap: of(queryParamMap), snapshot: { queryParamMap } } },
      ],
    });
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('parses only known layouts', () => {
    expect(parseStatusLayout('visual')).toBe('visual');
    expect(parseStatusLayout('nope')).toBeNull();
    expect(parseStatusLayout(null)).toBeNull();
  });

  it('uses the default layout without a query param', () => {
    expect(render(null).querySelector('.ss')?.getAttribute('data-layout')).toBe('highlights');
  });

  it('lets ?layout= switch the layout', () => {
    expect(render('simple').querySelector('.ss')?.getAttribute('data-layout')).toBe('simple');
    expect(render('visual').querySelector('.ss')?.getAttribute('data-layout')).toBe('visual');
  });

  it('ignores an unknown ?layout= value', () => {
    expect(render('bogus').querySelector('.ss')?.getAttribute('data-layout')).toBe('highlights');
  });
});
