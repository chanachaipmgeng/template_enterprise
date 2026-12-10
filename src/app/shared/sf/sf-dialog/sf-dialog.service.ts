import { Injectable } from '@angular/core';
import { DialogUtility } from '@syncfusion/ej2-popups';

/**
 * Thai labels for alert, confirm, and prompt buttons.
 * Syncfusion's close-icon tooltip (`dialog.close`) is registered in
 * `core/syncfusion-th.ts`, not in this service.
 */
export const SF_DIALOG_DEFAULTS = {
  ok: 'ตกลง',
  cancel: 'ยกเลิก',
  alertTitle: 'แจ้งเตือน',
  confirmTitle: 'ยืนยัน',
  promptTitle: 'ระบุค่า',
} as const;

export interface SfPredefinedDialogOptions {
  title?: string;
  okText?: string;
  cancelText?: string;
  width?: string | number;
  isModal?: boolean;
  cssClass?: string;
}

export interface SfPromptOptions extends SfPredefinedDialogOptions {
  value?: string;
  placeholder?: string;
}

/**
 * Alert and confirm go through `DialogUtility`. Syncfusion 32.2.x has no
 * `DialogUtility.prompt`, so prompt is a confirm dialog whose content is a text field.
 * The dialog is appended to `document.body`, which already carries the shell theme.
 */
@Injectable({ providedIn: 'root' })
export class SfDialogService {
  alert(content: string, options?: SfPredefinedDialogOptions): Promise<void> {
    if (typeof document === 'undefined') return Promise.resolve();
    return new Promise((resolve) => {
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        resolve();
      };
      const dialog = DialogUtility.alert({
        ...shellDialogArgs(content, options, SF_DIALOG_DEFAULTS.alertTitle),
        okButton: {
          text: options?.okText ?? SF_DIALOG_DEFAULTS.ok,
          click: () => dialog.hide(),
        },
        close: finish,
      });
    });
  }

  confirm(content: string, options?: SfPredefinedDialogOptions): Promise<boolean> {
    if (typeof document === 'undefined') return Promise.resolve(false);
    return new Promise((resolve) => {
      let settled = false;
      let accepted = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        resolve(accepted);
      };
      const dialog = DialogUtility.confirm({
        ...shellDialogArgs(content, options, SF_DIALOG_DEFAULTS.confirmTitle),
        okButton: {
          text: options?.okText ?? SF_DIALOG_DEFAULTS.ok,
          click: () => {
            accepted = true;
            dialog.hide();
          },
        },
        cancelButton: {
          text: options?.cancelText ?? SF_DIALOG_DEFAULTS.cancel,
          click: () => {
            accepted = false;
            dialog.hide();
          },
        },
        close: finish,
      });
    });
  }

  prompt(content: string, options?: SfPromptOptions): Promise<string | null> {
    if (typeof document === 'undefined') return Promise.resolve(null);
    const body = document.createElement('div');
    const text = document.createElement('p');
    text.textContent = content;
    text.style.margin = '0 0 12px';
    const field = document.createElement('input');
    field.type = 'text';
    field.className = 'e-input';
    field.value = options?.value ?? '';
    field.placeholder = options?.placeholder ?? '';
    field.autocomplete = 'off';
    field.style.boxSizing = 'border-box';
    field.style.width = '100%';
    body.append(text, field);

    return new Promise((resolve) => {
      let settled = false;
      let answer: string | null = null;
      const finish = () => {
        if (settled) return;
        settled = true;
        resolve(answer);
      };
      const dialog = DialogUtility.confirm({
        ...shellDialogArgs(body, options, SF_DIALOG_DEFAULTS.promptTitle),
        okButton: {
          text: options?.okText ?? SF_DIALOG_DEFAULTS.ok,
          click: () => {
            answer = field.value;
            dialog.hide();
          },
        },
        cancelButton: {
          text: options?.cancelText ?? SF_DIALOG_DEFAULTS.cancel,
          click: () => {
            answer = null;
            dialog.hide();
          },
        },
        close: finish,
      });
      field.addEventListener('keydown', (event) => {
        if (event.key !== 'Enter') return;
        event.preventDefault();
        answer = field.value;
        dialog.hide();
      });
      requestAnimationFrame(() => {
        field.focus();
        field.select();
      });
    });
  }
}

function shellDialogArgs(
  content: string | HTMLElement,
  options: SfPredefinedDialogOptions | undefined,
  title: string,
) {
  const extra = options?.cssClass?.trim();
  return {
    title: options?.title ?? title,
    content,
    isModal: options?.isModal ?? true,
    showCloseIcon: true,
    closeOnEscape: true,
    position: { X: 'center', Y: 'center' },
    width: options?.width ?? '420px',
    animationSettings: { effect: 'Fade' as const, duration: 180 },
    cssClass: extra ? `app-sf-predefined-dialog ${extra}` : 'app-sf-predefined-dialog',
  };
}
