import { exportCsv } from './file-download';

describe('exportCsv', () => {
  it('writes a UTF-8 BOM so Excel can open Thai text', async () => {
    const blobs: Blob[] = [];
    const originalCreate = URL.createObjectURL;
    const originalRevoke = URL.revokeObjectURL;
    const click = HTMLAnchorElement.prototype.click;
    URL.createObjectURL = (blob: Blob) => {
      blobs.push(blob);
      return 'blob:csv';
    };
    URL.revokeObjectURL = () => undefined;
    HTMLAnchorElement.prototype.click = () => undefined;
    try {
      exportCsv([{ name: 'กานต์' }], [{ field: 'name', headerText: 'ชื่อ' }], 'records');
      expect(blobs).toHaveLength(1);
      const bytes = new Uint8Array(await blobs[0]!.arrayBuffer());
      expect(Array.from(bytes.slice(0, 3))).toEqual([0xef, 0xbb, 0xbf]);
      expect(new TextDecoder().decode(bytes)).toContain('กานต์');
    } finally {
      URL.createObjectURL = originalCreate;
      URL.revokeObjectURL = originalRevoke;
      HTMLAnchorElement.prototype.click = click;
    }
  });
});
