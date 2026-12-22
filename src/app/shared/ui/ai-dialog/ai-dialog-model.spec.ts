import {
  AI_IMAGE_LIMIT,
  canSendFeedback,
  checkImage,
  designIssues,
  designSvg,
  hashString,
  shareUrl,
  svgFromDataUrl,
  toggleReason,
} from './ai-dialog-model';

describe('ai-dialog-model', () => {
  describe('checkImage', () => {
    it('accepts JPG, PNG and SVG within the limit', () => {
      expect(checkImage({ name: 'a.jpg', type: 'image/jpeg', size: 10 })).toBeNull();
      expect(checkImage({ name: 'a.png', type: 'image/png', size: 10 })).toBeNull();
      expect(checkImage({ name: 'a.svg', type: 'image/svg+xml', size: 10 })).toBeNull();
    });

    it('refuses other types and files over 5 MB', () => {
      expect(checkImage({ name: 'a.gif', type: 'image/gif', size: 10 })).toBe('type');
      expect(checkImage({ name: 'a.pdf', type: 'application/pdf', size: 10 })).toBe('type');
      expect(checkImage({ name: 'a.png', type: 'image/png', size: AI_IMAGE_LIMIT + 1 })).toBe('size');
      expect(checkImage({ name: 'a.png', type: 'image/png', size: AI_IMAGE_LIMIT })).toBeNull();
    });

    it('judges a file without a MIME type by its extension', () => {
      expect(checkImage({ name: 'PHOTO.JPEG', type: '', size: 10 })).toBeNull();
      expect(checkImage({ name: 'notes.txt', type: '', size: 10 })).toBe('type');
    });
  });

  describe('designSvg', () => {
    const base = { name: 'Poster', style: 'poster', prompt: 'a calm lake', imageName: 'ref.png' };

    it('is stable for the same request and differs for another variant', () => {
      expect(designSvg(base, 0)).toBe(designSvg(base, 0));
      expect(designSvg(base, 1)).not.toBe(designSvg(base, 0));
    });

    it('escapes the name inside the picture', () => {
      const svg = svgFromDataUrl(designSvg({ ...base, name: '<b>"x"</b>' }));
      expect(svg).not.toContain('<b>');
      expect(svg).toContain('&lt;b&gt;');
    });

    it('is a data URL whose text is an SVG', () => {
      const url = designSvg(base);
      expect(url.startsWith('data:image/svg+xml')).toBe(true);
      expect(svgFromDataUrl(url).startsWith('<svg')).toBe(true);
    });
  });

  it('hashString is stable and spreads different input', () => {
    expect(hashString('abc')).toBe(hashString('abc'));
    expect(hashString('abc')).not.toBe(hashString('abd'));
  });

  describe('designIssues', () => {
    it('asks for a name and a style on the first step', () => {
      expect(designIssues(0, { name: ' ', style: '', prompt: '' })).toEqual(['name', 'style']);
      expect(designIssues(0, { name: 'A', style: 'poster', prompt: '' })).toEqual([]);
    });

    it('asks for a prompt on the second step', () => {
      expect(designIssues(1, { name: 'A', style: 'poster', prompt: '  ' })).toEqual(['prompt']);
      expect(designIssues(1, { name: '', style: '', prompt: 'go' })).toEqual([]);
    });
  });

  describe('feedback', () => {
    it('toggles a reason on and off', () => {
      expect(toggleReason([], 'missing')).toEqual(['missing']);
      expect(toggleReason(['missing', 'ignored'], 'missing')).toEqual(['ignored']);
    });

    it('can be sent with a reason or some words', () => {
      expect(canSendFeedback([], '')).toBe(false);
      expect(canSendFeedback([], '   ')).toBe(false);
      expect(canSendFeedback(['incorrect'], '')).toBe(true);
      expect(canSendFeedback([], 'wrong date')).toBe(true);
    });
  });

  it('shareUrl is stable per scope and seed and differs across scopes', () => {
    expect(shareUrl('chat', 'x')).toBe(shareUrl('chat', 'x'));
    expect(shareUrl('chat', 'x')).not.toBe(shareUrl('prompt', 'x'));
    expect(shareUrl('chat', 'x').startsWith('https://')).toBe(true);
  });
});
