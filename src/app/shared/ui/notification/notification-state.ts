import { linkedSignal } from '@angular/core';
import { markAllRead, markRead, resolveItem, type NotificationItem } from '../../../core/notification-model';

/**
 * Local copy of a notification list for a block. It follows the `source` input whenever that changes, and lets the
 * block mark items read or answer a request on its own, so a block works alone and also under a parent that owns the list.
 * Call it in a field initializer (it needs an injection context).
 */
export function notificationState(source: () => readonly NotificationItem[]) {
  const items = linkedSignal<NotificationItem[]>(() => [...source()]);
  return {
    items,
    markOne: (id: string) => items.update((list) => markRead(list, id)),
    markAll: (tab?: string) => items.update((list) => markAllRead(list, tab)),
    answer: (id: string, label: string) => items.update((list) => resolveItem(list, id, label)),
  };
}
