import { InjectionToken } from '@angular/core';

/** One page the palette can open: the route is built from the id by the palette. */
export interface CommandSourceEntry {
  id: string;
  label: string;
}

/**
 * Where the palette finds pages besides the menu. `shared/ui` must not import from `features`,
 * so the shell provides these lists instead (see `AppShell.providers`).
 */
export interface CommandSources {
  /** Composed showcase screens (`/showcase/:id`), known at start-up. */
  showcase: readonly CommandSourceEntry[];
  /** Component catalogue (`/catalog/:id`), loaded the first time the palette opens. */
  catalog: () => Promise<readonly CommandSourceEntry[]>;
}

export const COMMAND_SOURCES = new InjectionToken<CommandSources>('COMMAND_SOURCES', {
  factory: () => ({ showcase: [], catalog: async () => [] }),
});
