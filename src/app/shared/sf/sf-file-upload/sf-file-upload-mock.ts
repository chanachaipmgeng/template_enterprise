const SAVE = 'https://sf-mock.invalid/save';
const REMOVE = 'https://sf-mock.invalid/remove';

export const SF_FILE_UPLOAD_MOCK_SAVE = SAVE;
export const SF_FILE_UPLOAD_MOCK_REMOVE = REMOVE;

interface MockXhr extends XMLHttpRequest {
  __sfUrl?: string;
}

let installs = 0;
let nativeOpen: typeof XMLHttpRequest.prototype.open | null = null;
let nativeSend: typeof XMLHttpRequest.prototype.send | null = null;

/**
 * Answers Syncfusion Uploader XHR calls for the mock save/remove URLs.
 * The uploader uses XMLHttpRequest, so an Angular HTTP interceptor never sees it.
 * `send` returns before the browser opens a socket.
 */
export function retainSfFileUploadMock(): () => void {
  if (typeof XMLHttpRequest === 'undefined') return () => undefined;
  if (installs === 0) {
    nativeOpen = XMLHttpRequest.prototype.open;
    nativeSend = XMLHttpRequest.prototype.send;
    const open = nativeOpen;
    const send = nativeSend;
    XMLHttpRequest.prototype.open = function (
      this: MockXhr,
      method: string,
      url: string | URL,
      async?: boolean,
      username?: string | null,
      password?: string | null,
    ): void {
      this.__sfUrl = String(url);
      open.call(this, method, url, async ?? true, username ?? null, password ?? null);
    } as typeof XMLHttpRequest.prototype.open;
    XMLHttpRequest.prototype.send = function (this: MockXhr, body?: Document | XMLHttpRequestBodyInit | null): void {
      if (this.__sfUrl !== SAVE && this.__sfUrl !== REMOVE) {
        send.call(this, body ?? null);
        return;
      }
      const xhr = this;
      const fake = {
        readyState: 4,
        status: 200,
        statusText: 'OK',
        responseText: '{"status":"ok"}',
        getAllResponseHeaders: () => '',
      };
      const event = {
        target: fake,
        currentTarget: fake,
        lengthComputable: true,
        loaded: 1,
        total: 1,
      } as unknown as ProgressEvent;
      window.setTimeout(() => {
        const progress = xhr.upload?.onprogress;
        if (progress) progress.call(xhr, event);
        const load = xhr.onload;
        if (load) load.call(xhr, event);
      }, 40);
    } as typeof XMLHttpRequest.prototype.send;
  }
  installs += 1;
  return () => {
    installs -= 1;
    if (installs === 0 && nativeOpen && nativeSend) {
      XMLHttpRequest.prototype.open = nativeOpen;
      XMLHttpRequest.prototype.send = nativeSend;
      nativeOpen = null;
      nativeSend = null;
    }
  };
}
