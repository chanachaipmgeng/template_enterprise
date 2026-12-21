import { localeSignal, t } from '../../core/i18n';
import type { SearchChip, SearchItem, SearchPerson } from '../../shared/ui';
import { SF_CATALOG, catalogGroupLabel } from '../catalog/sf-catalog.registry';
import { SHOWCASE_DEMOS } from './demos';
import { ORG_PEOPLE } from './org-chart.data';

/** Sample people for the contacts demo: the org-chart roster. */
export const SEARCH_PEOPLE: readonly SearchPerson[] = ORG_PEOPLE.map((person) => ({
  id: person.id,
  name: person.name,
  role: person.role,
}));

export function searchChips(): SearchChip[] {
  localeSignal();
  return [
    { value: 'pages', text: t('searchGroupPages') },
    { value: 'components', text: t('searchGroupComponents') },
    { value: 'people', text: t('searchGroupPeople') },
  ];
}

/** Pages, catalog components and people in one list, tagged so chips can filter them. */
export function buildSearchItems(): SearchItem[] {
  localeSignal();
  const pages = t('searchGroupPages');
  const components = t('searchGroupComponents');
  const people = t('searchGroupPeople');
  return [
    ...SHOWCASE_DEMOS.map<SearchItem>((demo) => ({
      id: `page-${demo.id}`,
      label: demo.label,
      subtitle: demo.description,
      group: pages,
      iconCss: demo.icon,
      tags: ['pages'],
      route: `/showcase/${demo.id}`,
    })),
    ...SF_CATALOG.map<SearchItem>((entry) => ({
      id: `cmp-${entry.id}`,
      label: entry.label,
      subtitle: catalogGroupLabel(entry.group),
      group: components,
      iconCss: 'e-icons e-grid-view',
      tags: ['components'],
      route: `/catalog/${entry.id}`,
    })),
    ...ORG_PEOPLE.map<SearchItem>((person) => ({
      id: `ppl-${person.id}`,
      label: person.name,
      subtitle: person.role,
      group: people,
      personName: person.name,
      tags: ['people'],
    })),
  ];
}

/** The first few pages, shown under "Frequently used" while the field is empty. */
export function buildSuggestions(items: readonly SearchItem[]): SearchItem[] {
  localeSignal();
  const frequent = t('searchGroupFrequent');
  return items
    .filter((item) => item.tags?.includes('pages'))
    .slice(0, 4)
    .map((item) => ({ ...item, id: `fav-${item.id}`, group: frequent }));
}
