import { InjectionToken } from '@angular/core';

/**
 * Gates Preview Syncfusion wrappers (Modern Rich Text Editor, Form Builder, Form Renderer).
 * The default is off. The catalog route turns it on so a preview demo can render there
 * without leaking an unstable API into the rest of the app.
 */
export const SF_PREVIEW_ENABLED = new InjectionToken<boolean>('SF_PREVIEW_ENABLED', {
  factory: () => false,
});
