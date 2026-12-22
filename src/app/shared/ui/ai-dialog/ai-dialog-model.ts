/** Largest image the design dialog accepts, in bytes (5 MB). */
export const AI_IMAGE_LIMIT = 5 * 1024 * 1024;

export type ImageIssue = 'type' | 'size';

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/svg+xml'];
const IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.svg'];

/**
 * Whether a picked file can be used as the reference image: JPG, PNG or SVG, up to `limit` bytes.
 * Returns what is wrong with it, or `null` when it is fine. A file with no MIME type is judged by its extension.
 */
export function checkImage(file: { name: string; type: string; size: number }, limit = AI_IMAGE_LIMIT): ImageIssue | null {
  const name = file.name.toLowerCase();
  const typeOk = file.type ? IMAGE_TYPES.includes(file.type) : IMAGE_EXTENSIONS.some((ext) => name.endsWith(ext));
  if (!typeOk) return 'type';
  return file.size > limit ? 'size' : null;
}

/** A small stable number for a string (FNV-1a), used to pick colors and link names without a random source. */
export function hashString(text: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

export function escapeXml(text: string): string {
  return text.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);
}

export interface DesignInput {
  name: string;
  style: string;
  prompt: string;
  imageName: string;
}

/**
 * A stand-in "generated design": soft shapes whose colors come from a hash of the request. The same request and `variant`
 * give the same picture; a higher `variant` (Regenerate) gives another one. Returns an SVG data URL.
 */
export function designSvg(input: DesignInput, variant = 0): string {
  const seed = hashString(`${input.name}|${input.style}|${input.prompt}|${input.imageName}|${variant}`);
  const hue = seed % 360;
  const shift = 40 + ((seed >>> 9) % 80);
  const a = `hsl(${hue} 70% 55%)`;
  const b = `hsl(${(hue + shift) % 360} 75% 60%)`;
  const c = `hsl(${(hue + shift * 2) % 360} 65% 45%)`;
  const label = escapeXml(input.name.trim().slice(0, 28) || input.style);
  const x1 = 60 + ((seed >>> 3) % 120);
  const y1 = 50 + ((seed >>> 5) % 80);
  const x2 = 220 + ((seed >>> 7) % 140);
  const y2 = 120 + ((seed >>> 11) % 90);
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 300" width="480" height="300" role="img" aria-label="${label}">` +
    `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${c}"/></linearGradient></defs>` +
    `<rect width="480" height="300" rx="20" fill="url(#g)"/>` +
    `<circle cx="${x1}" cy="${y1}" r="${50 + (seed % 40)}" fill="${b}" fill-opacity="0.75"/>` +
    `<circle cx="${x2}" cy="${y2}" r="${70 + ((seed >>> 13) % 50)}" fill="${b}" fill-opacity="0.5"/>` +
    `<rect x="${x1}" y="${y2 - 20}" width="150" height="14" rx="7" fill="white" fill-opacity="0.85"/>` +
    `<rect x="${x1}" y="${y2 + 6}" width="96" height="14" rx="7" fill="white" fill-opacity="0.55"/>` +
    `<text x="24" y="276" font-family="sans-serif" font-size="20" font-weight="700" fill="white">${label}</text>` +
    `</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/** The raw SVG text behind a `designSvg` data URL, for saving it as a file. */
export function svgFromDataUrl(url: string): string {
  const index = url.indexOf(',');
  return index < 0 ? '' : decodeURIComponent(url.slice(index + 1));
}

export interface DesignDraft {
  name: string;
  style: string;
  prompt: string;
}

export type DesignField = 'name' | 'style' | 'prompt';

/** Which fields still need an answer on a step of the design dialog (0 = basic info, 1 = prompt). */
export function designIssues(step: number, draft: DesignDraft): DesignField[] {
  const issues: DesignField[] = [];
  if (step === 0) {
    if (!draft.name.trim()) issues.push('name');
    if (!draft.style) issues.push('style');
  } else if (!draft.prompt.trim()) {
    issues.push('prompt');
  }
  return issues;
}

export type FeedbackReason = 'incorrect' | 'missing' | 'ignored';

/** Adds the reason when it is not chosen yet, removes it when it is. */
export function toggleReason(list: readonly FeedbackReason[], id: FeedbackReason): FeedbackReason[] {
  return list.includes(id) ? list.filter((item) => item !== id) : [...list, id];
}

/** Feedback can be sent with at least one reason or some written words. */
export function canSendFeedback(reasons: readonly FeedbackReason[], other: string): boolean {
  return reasons.length > 0 || other.trim().length > 0;
}

export type ShareScope = 'prompt' | 'chat';

/** A made-up public address for the demo. The same scope and seed give the same address. */
export function shareUrl(scope: ShareScope, seed: string): string {
  return `https://share.example.com/ai/${scope === 'chat' ? 'chat' : 'reply'}-${hashString(`${scope}|${seed}`).toString(36)}`;
}
