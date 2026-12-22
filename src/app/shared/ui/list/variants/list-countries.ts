import { ChangeDetectionStrategy, Component, computed, input, model, signal } from '@angular/core';
import { localeSignal, t } from '../../../../core/i18n';
import { SfTextboxComponent } from '../../../sf/sf-textbox/sf-textbox';
import { ListFrameComponent } from '../list-frame';
import { ListLeadComponent } from '../list-lead';
import { searchItems } from '../list-model';
import { ListRowComponent } from '../list-row';

export interface ListCountry {
  /** Two-letter ISO code, shown in the tile where a flag would be. */
  code: string;
  name: string;
  /** Dial code such as `+66`. */
  dial: string;
}

/**
 * Country and dial-code picker: a search box over a scrolling list. The ISO code sits in a tile (no remote
 * flag images), the dial code at the end. `selectedCode` is two-way.
 */
@Component({
  selector: 'app-list-countries',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ListFrameComponent, ListRowComponent, ListLeadComponent, SfTextboxComponent],
  template: `
    <app-list [label]="label()" [empty]="!visible().length" [maxHeight]="maxHeight()">
      <app-sf-textbox
        header
        prependIcon="e-icons e-search"
        [placeholder]="copy().search"
        [showClearButton]="true"
        [value]="query()"
        (valueChange)="query.set($event)"
      />
      @for (country of visible(); track country.code; let i = $index) {
        <app-list-row
          [index]="i"
          [compact]="true"
          [title]="country.name"
          [meta]="country.dial"
          [selected]="selectedCode() === country.code"
          [interactive]="true"
          (activated)="selectedCode.set(country.code)"
        >
          <app-list-lead lead [text]="country.code" tone="teal" />
        </app-list-row>
      }
    </app-list>
  `,
})
export class ListCountriesComponent {
  readonly items = input.required<readonly ListCountry[]>();
  readonly selectedCode = model<string | null>(null);
  readonly label = input('ประเทศและรหัสโทร');
  readonly maxHeight = input('360px');

  protected readonly query = signal('');
  protected readonly visible = computed(() =>
    searchItems(this.items(), this.query(), (country) => [country.name, country.dial, country.code]),
  );
  protected readonly copy = computed(() => {
    localeSignal();
    return { search: t('listSearch') };
  });
}
