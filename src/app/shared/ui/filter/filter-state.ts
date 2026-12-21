import { computed, linkedSignal } from '@angular/core';
import { activeCount, emptyValues, setValue, type FilterFieldDef, type FilterValue, type FilterValues } from './filter-model';

/**
 * Draft values for a filter block. The draft follows the `initial` input whenever it changes, and the user edits it
 * until they press apply. Call it in a field initializer (it needs an injection context).
 */
export function filterState(fields: () => readonly FilterFieldDef[], initial: () => FilterValues | undefined) {
  const values = linkedSignal<FilterValues>(() => ({ ...emptyValues(fields()), ...(initial() ?? {}) }));
  return {
    values,
    count: computed(() => activeCount(fields(), values())),
    set: (id: string, value: FilterValue) => values.update((current) => setValue(current, id, value)),
    clear: () => values.set(emptyValues(fields())),
  };
}
